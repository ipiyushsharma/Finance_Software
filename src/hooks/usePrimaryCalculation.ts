// Path: src/hooks/usePrimaryCalculation.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PrimaryCalcRow, SelectedGL } from '../types/primaryAllocation'
import {
  fetchAllCostCenters, fetchExistingPrimaryAllocation,
  savePrimaryAllocationData, getStoredSelectedGL, clearStoredSelectedGL,
  exportGLCostingCSV, parseGLCostingCSV,
} from '../services/primaryAllocation'

// ── Recalculate percentages ───────────────────────────────────
const recalcPercents = (rows: PrimaryCalcRow[]): PrimaryCalcRow[] => {
  const total = rows.reduce((sum, r) => sum + (parseFloat(r.variable_of_bases) || 0), 0)
  let running = 0
  
  // Find index of the last row that has a value entered
  const lastValidIndex = rows.reduce((lastIdx, row, idx) => {
    return (row.variable_of_bases.trim() !== '') ? idx : lastIdx
  }, -1)

  return rows.map((row, idx) => {
    if (row.variable_of_bases.trim() === '') {
      return { ...row, percent_variable_of_bases: '', flag: 'Red Flag' }
    }

    const val = parseFloat(row.variable_of_bases) || 0
    let pctStr = ''
    
    if (total === 0) {
      pctStr = '0%'
    } else {
      const isLast = idx === lastValidIndex
      let pct: number
      if (isLast) {
        pct = parseFloat((100 - running).toFixed(3))
      } else {
        pct = parseFloat(((val / total) * 100).toFixed(3))
        running += pct
      }
      pctStr = `${pct}%`
    }

    return {
      ...row,
      percent_variable_of_bases: pctStr,
      flag: 'Green Flag',
    }
  })
}

export const usePrimaryCalculation = () => {
  const navigate = useNavigate()

  const [selectedGL, setSelectedGL] = useState<SelectedGL | null>(null)
  const [rows, setRows] = useState<PrimaryCalcRow[]>([])
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── Load on mount ─────────────────────────────────────────
  useEffect(() => {
    const stored = getStoredSelectedGL()
    if (!stored) { navigate('/primary-allocation'); return }
    setSelectedGL(stored)

    const load = async () => {
      setLoading(true)
      try {
        // Check existing data first
        const existing = await fetchExistingPrimaryAllocation(stored.gl_code, stored.base)

        if (existing.length > 0) {
          // Populate with existing data
          const mapped: PrimaryCalcRow[] = existing.map((r: any) => ({
            head: r.head || '',
            code: r.cost_centre || '',
            name: r.name || '',
            dept: r.dept || '',
            variable_of_bases: r.variable_of_bases || '',
            percent_variable_of_bases: r.percent_variable_of_bases || '',
            flag: (r.variable_of_bases && r.percent_variable_of_bases) ? 'Green Flag' : 'Red Flag',
          }))
          setRows(recalcPercents(mapped))
        } else {
          // Load fresh cost centers with filters
          const filters = {
            location: localStorage.getItem('selectedLocation') || '',
            periodFrom: localStorage.getItem('selectedPeriodFrom') || '',
            periodTo: localStorage.getItem('selectedPeriodTo') || '',
            financial: localStorage.getItem('selectedFinancialReporting') || '',
          }
          const costCenters = await fetchAllCostCenters(filters)
          const mapped: PrimaryCalcRow[] = costCenters.map((cc: {
            head: string; code: string; name: string; additional_info: string
          }) => ({
            head: cc.head, code: cc.code, name: cc.name,
            dept: cc.additional_info || '',
            variable_of_bases: '', percent_variable_of_bases: '',
            flag: 'Red Flag' as const,
          }))
          setRows(mapped)
        }
      } catch (err) { 
        console.error(err)
        setError('Error loading data.') 
      }
      finally { setLoading(false) }
    }
    load()
  }, [navigate])

  // ── Update variable → recalc % ────────────────────────────
  const updateVariable = useCallback((code: string, value: string) => {
    // Note: If multiple rows have same code, this will update all of them.
    // In many apps, code is unique, but if it's not, we might need a unique ID.
    setRows(prev => recalcPercents(prev.map(r => r.code === code ? { ...r, variable_of_bases: value } : r)))
  }, [])

  // ── Delete selected ───────────────────────────────────────
  const handleDelete = useCallback(() => {
    if (!selectedCode) { alert('Please select a row.'); return }
    if (!confirm('Delete this row?')) return
    setRows(prev => recalcPercents(prev.filter(r => r.code !== selectedCode)))
    setSelectedCode(null)
  }, [selectedCode])

  // ── Save ──────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!selectedGL) return

    const complete = rows.filter(r => r.variable_of_bases && r.percent_variable_of_bases)
    const totalPct = complete.reduce((sum, r) => sum + (parseFloat(r.percent_variable_of_bases) || 0), 0)

    // Validation: Total must be <= 100%
    if (totalPct > 100.001) {
      alert(`Error: Total percentage cannot exceed 100%. Current total: ${totalPct.toFixed(3)}%`)
      return
    }

    // Validation: 0% and negative percentages are allowed per user request

    if (!confirm('Save primary allocation data?')) return

    const hasIncomplete = rows.some(r => r.variable_of_bases && !r.percent_variable_of_bases)
    if (hasIncomplete) {
      alert('Some rows are incomplete and will be ignored.')
    }

    try {
      const data = await savePrimaryAllocationData(selectedGL, complete)
      if (data.message) {
        clearStoredSelectedGL()
        alert('✅ Primary allocation saved successfully!')
        navigate('/primary-allocation?viewMode=allocate')
      } else {
        alert('Error: ' + (data.error || 'Save failed'))
      }
    } catch {
      alert('Network error while saving.')
    }
  }, [rows, selectedGL, navigate])

  // ── Export CSV ────────────────────────────────────────────
  const handleExport = useCallback(() => {
    if (!selectedGL) return
    const csvRows = rows.map(r => ({
      id: '', gl_code: selectedGL.gl_code, gl_desc: selectedGL.gl_desc,
      cost_centre: r.code, name: r.name, amount: r.variable_of_bases || '',
      head: r.head, dept: r.dept, flag: r.flag,
    }))
    exportGLCostingCSV(csvRows)
  }, [rows, selectedGL])

  // ── Import CSV ────────────────────────────────────────────
  const handleImport = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const parsedRows = parseGLCostingCSV(reader.result as string)
      if (parsedRows.length === 0) { alert('No valid data found in CSV.'); return }
      
      setRows(prev => {
        const newRows = prev.map(r => {
          const matchingParsed = parsedRows.find(p => p.cost_centre === r.code)
          if (matchingParsed && matchingParsed.amount) {
            return { ...r, variable_of_bases: matchingParsed.amount }
          }
          return r
        })
        return recalcPercents(newRows)
      })
    }
    reader.readAsText(file)
  }, [])

  return {
    selectedGL, rows, selectedCode, setSelectedCode,
    loading, error,
    updateVariable, handleDelete, handleSave, handleExport, handleImport,
  }
}