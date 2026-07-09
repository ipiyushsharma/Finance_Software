// Path: src/hooks/usePrimaryAllocation.ts
// ============================================================

import { useState, useCallback, useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { PrimaryOption, GLCostingRow, GLLedgerRow, AllocationBase } from '../types/primaryAllocation'
import {
  fetchGLLedgerData, saveGLCosting, exportGLCostingCSV,
  parseGLCostingCSV, storeSelectedGL, fetchAllPrimaryAllocations,
} from '../services/primaryAllocation'

const ROWS_PER_PAGE = 60

const genId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2)

const computeFlag = (r: Partial<GLCostingRow>): 'Green Flag' | 'Red Flag' =>
  (r.gl_code && r.gl_desc && r.cost_centre && r.amount && r.head && r.dept)
    ? 'Green Flag' : 'Red Flag'

const emptyRow = (): GLCostingRow => ({
  id: genId(), gl_code: '', gl_desc: '', cost_centre: '',
  name: '', amount: '', head: '', dept: '', flag: 'Red Flag',
})

const getDashboardInfo = () => {
  try {
    return {
      location: localStorage.getItem('selectedLocation') || '-',
      period: localStorage.getItem('selectedPeriodFrom') && localStorage.getItem('selectedPeriodTo')
        ? `${localStorage.getItem('selectedPeriodFrom')} to ${localStorage.getItem('selectedPeriodTo')}`
        : '-',
      financial: localStorage.getItem('selectedFinancialReporting') || '-',
    }
  } catch { return { location: '-', period: '-', financial: '-' } }
}

export const usePrimaryAllocation = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // ── Option state ──────────────────────────────────────────
  const [option, setOption] = useState<PrimaryOption>('')
  const [viewMode, setViewMode] = useState<'option' | 'create' | 'import' | 'allocate' | 'consolidate'>('option')
  const [plantFilter, setPlantFilter] = useState<string>('')

  // ── Handle redirection viewMode ──────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const mode = params.get('viewMode') as any
    if (mode && ['option', 'create', 'import', 'allocate', 'consolidate'].includes(mode)) {
      setViewMode(mode)
      if (mode === 'allocate' || mode === 'consolidate') setOption(mode)
    }
  }, [location.search])

  // ── ALL GL Costing rows (full data) ───────────────────────
  const [allGlRows, setAllGlRows] = useState<GLCostingRow[]>([emptyRow()])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // ── Pagination — GL Costing (Create + Import) ─────────────
  const [glPage, setGlPage] = useState(1)
  const glTotalPages = Math.max(1, Math.ceil(allGlRows.length / ROWS_PER_PAGE))
  const glPageData = allGlRows.slice((glPage - 1) * ROWS_PER_PAGE, glPage * ROWS_PER_PAGE)

  // ── ALL GL Ledger rows (Allocate Base) ────────────────────
  const [allLedgerRows, setAllLedgerRows] = useState<GLLedgerRow[]>([])
  const [ledgerLoading, setLedgerLoading] = useState(false)

  // ── Pagination — GL Ledger (Allocate Base) ────────────────
  const [ledgerPage, setLedgerPage] = useState(1)
  // ── Compute filtered ledger rows ──────────────────────────
  const filteredLedgerRows = useMemo(() => {
    if (!plantFilter) return allLedgerRows
    return allLedgerRows.filter(r => 
      r.source_locations?.split(',').map(s => s.trim()).includes(plantFilter)
    )
  }, [allLedgerRows, plantFilter])

  const ledgerTotalPages = Math.max(1, Math.ceil(filteredLedgerRows.length / ROWS_PER_PAGE))
  const ledgerPageData = filteredLedgerRows.slice((ledgerPage - 1) * ROWS_PER_PAGE, ledgerPage * ROWS_PER_PAGE)

  // ── Dashboard info ────────────────────────────────────────
  const [dashboardInfo] = useState(getDashboardInfo)

  // ── Proceed ───────────────────────────────────────────────
  const handleProceed = useCallback(() => {
    if (!option) { alert('Please select an option.'); return }
    if (!confirm('Are you sure you want to proceed?')) return

    if (option === 'consolidate') {
      localStorage.setItem('selectedLocation', 'Consolidate')
      localStorage.setItem('selectedFinancialReporting', 'Consolidated')
      // Trigger a window storage event to notify FilterCards
      window.dispatchEvent(new Event('storage'))
    }

    setViewMode(option as any)
    setGlPage(1)
    setLedgerPage(1)
  }, [option])

  // ── Load GL Ledger for Allocate Base ─────────────────────
  useEffect(() => {
    if (!['allocate', 'consolidate'].includes(viewMode)) return
    const load = async () => {
      setLedgerLoading(true)
      try {
        const [ledgerData, existingAllocations] = await Promise.all([
          fetchGLLedgerData(viewMode === 'consolidate'),
          fetchAllPrimaryAllocations()
        ])

        // Create a map of gl_code -> base for quick lookup
        const allocationMap = new Map()
        existingAllocations.forEach((item: any) => {
          if (item.gl_code && item.base) {
            // Since one GL can have multiple cost center rows, 
            // any row with a base indicates the GL is processed.
            allocationMap.set(item.gl_code, item.base)
          }
        })

        setAllLedgerRows(ledgerData.map((r: any) => {
          const base = allocationMap.get(r.gl_code) || ''
          return {
            gl_code: r.gl_code,
            account_description: r.gl_description || r.account_description || '',
            amount: r.amount,
            base: base as AllocationBase,
            flag: base ? 'Green Flag' : 'Red Flag',
            source_locations: r.source_locations,
          }
        }))
        setLedgerPage(1)
      } catch (err) { 
        console.error(err)
        setError('Error loading GL Ledger data.') 
      }
      finally { setLedgerLoading(false) }
    }
    load()
  }, [viewMode])

  // ── GL Costing: update cell ───────────────────────────────
  const updateGLRow = useCallback((id: string, field: keyof GLCostingRow, value: string) => {
    setAllGlRows(prev => prev.map(r => {
      if (r.id !== id) return r
      const updated = { ...r, [field]: value }
      updated.flag = computeFlag(updated)
      return updated
    }))
  }, [])

  // ── GL Costing: add row ───────────────────────────────────
  const addGLRow = useCallback(() => {
    setAllGlRows(prev => [...prev, emptyRow()])
    // Go to last page when adding new row
    setGlPage(() => {
      const newTotal = Math.ceil((allGlRows.length + 1) / ROWS_PER_PAGE)
      return newTotal
    })
  }, [allGlRows.length])

  // ── GL Costing: delete selected ───────────────────────────
  const deleteSelected = useCallback(() => {
    if (!selectedId) { alert('Please select a row.'); return }
    if (!confirm('Delete this row?')) return
    setAllGlRows(prev => {
      const updated = prev.filter(r => r.id !== selectedId)
      // Adjust page if needed
      const newTotal = Math.max(1, Math.ceil(updated.length / ROWS_PER_PAGE))
      setGlPage(p => Math.min(p, newTotal))
      return updated
    })
    setSelectedId(null)
  }, [selectedId])

  // ── GL Costing: clear all ─────────────────────────────────
  const clearAll = useCallback(() => {
    if (!confirm('Clear all rows?')) return
    setAllGlRows([emptyRow()])
    setSelectedId(null)
    setGlPage(1)
  }, [])

  // ── GL Costing: save to DB ────────────────────────────────
  const saveAll = useCallback(async () => {
    if (!confirm('Save all to database?')) return
    const valid = allGlRows.filter(r => r.flag === 'Green Flag')
    if (valid.length === 0) { alert('No complete rows to save.'); return }

    setLoading(true)
    try {
      const data = await saveGLCosting(valid)
      if (data.message) {
        setSuccessMsg(`✅ ${data.message}`)
        setTimeout(() => setSuccessMsg(''), 3000)
      } else {
        setError(data.error || 'Save failed')
      }
    } catch { setError('Network error.') }
    finally { setLoading(false) }
  }, [allGlRows])

  // ── GL Costing: CSV Import ────────────────────────────────
  const importCSV = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const rows = parseGLCostingCSV(reader.result as string)
      if (rows.length === 0) { alert('No valid data found in CSV.'); return }
      setAllGlRows(rows)
      setGlPage(1)
      setSelectedId(null)
    }
    reader.readAsText(file)
  }, [])

  // ── GL Costing: Export CSV ────────────────────────────────
  const exportCSV = useCallback(() => exportGLCostingCSV(allGlRows), [allGlRows])

  // ── Allocate Base: select base → navigate ─────────────────
  const handleBaseSelect = useCallback((gl_code: string, base: AllocationBase) => {
    setAllLedgerRows(prev => prev.map(r =>
      r.gl_code === gl_code ? { ...r, base, flag: base ? 'Green Flag' : 'Red Flag' } : r
    ))
    if (!base) return

    const row = allLedgerRows.find(r => r.gl_code === gl_code)
    if (!row) return

    storeSelectedGL({
      gl_code: row.gl_code,
      gl_desc: row.account_description,
      amount: row.amount,
      base,
    })
    navigate('/primary-allocation/calculate')
  }, [allLedgerRows, navigate])

  // ── Allocate Base: Edit button ────────────────────────────
  const handleEditGL = useCallback((gl_code: string) => {
    const row = allLedgerRows.find(r => r.gl_code === gl_code)
    if (!row || !row.base) return

    storeSelectedGL({
      gl_code: row.gl_code,
      gl_desc: row.account_description,
      amount: row.amount,
      base: row.base,
    })
    navigate('/primary-allocation/calculate')
  }, [allLedgerRows, navigate])

  return {
    // Option
    option, setOption, viewMode, handleProceed,
    dashboardInfo,

    // GL Costing rows + pagination
    allGlRows, glPageData, glPage, setGlPage, glTotalPages,
    selectedId, setSelectedId,
    loading, error, successMsg,
    updateGLRow, addGLRow, deleteSelected, clearAll,
    saveAll, importCSV, exportCSV,

    // GL Ledger rows + pagination
    allLedgerRows, ledgerPageData, ledgerPage, setLedgerPage, ledgerTotalPages,
    ledgerLoading,
    handleBaseSelect, handleEditGL,
    plantFilter, setPlantFilter,

    // Constants
    ROWS_PER_PAGE,
  }
}