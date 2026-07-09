// Path: src/hooks/useCostGroup.ts

import { useState, useCallback } from 'react'
import type { CostGroupOption, CostGroupRow } from '../types/costGroup'
import { saveCostGroup, parseCostGroupCSV, exportCostGroupCSV, fetchGLLedgerMapping } from '../services/costGroup'

const ROWS_PER_PAGE = 50

const genId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2)

const computeFlag = (r: Partial<CostGroupRow>): 'Green Flag' | 'Red Flag' =>
  (r.gl_code && r.gl_desc && r.head1 && r.head2 && r.cost_group)
    ? 'Green Flag' : 'Red Flag'

const emptyRow = (): CostGroupRow => ({
  id: genId(), gl_code: '', gl_desc: '', head1: '', head2: '',
  cost_group: '', sub_cost_group: '', amount: '', flag: 'Red Flag',
})

export const useCostGroup = () => {
  const [option,   setOption]   = useState<CostGroupOption>('')
  const [viewMode, setViewMode] = useState<'option' | 'create' | 'import'>('option')

  // ── All rows ──────────────────────────────────────────────
  const [allRows,    setAllRows]    = useState<CostGroupRow[]>([emptyRow()])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [extraAmountCols, setExtraAmountCols] = useState<string[]>([])  // extra amount col headers
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // ── Pagination ─────────────────────────────────────────────
  const [page,       setPage]       = useState(1)
  const totalPages   = Math.max(1, Math.ceil(allRows.length / ROWS_PER_PAGE))
  const pageData     = allRows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  // ── Proceed ────────────────────────────────────────────────
  const handleProceed = useCallback(async () => {
    if (!option) { alert('Please select an option.'); return }
    if (!confirm('Are you sure you want to proceed?')) return

    if (option === 'create') {
      setLoading(true)
      try {
        const data = await fetchGLLedgerMapping()
        if (data && Array.isArray(data) && data.length > 0) {
          const mappedRows = data.map((item: any) => ({
            id: genId(),
            gl_code: item.gl_code || '',
            gl_desc: item.gl_description || '',
            head1: item.head1 || '',
            head2: item.head2 || '',
            cost_group: '',
            sub_cost_group: '',
            amount: item.amount || '',
            flag: 'Red Flag', // needs cost group to be green
          }))
          setAllRows(mappedRows)
        } else {
          setAllRows([emptyRow()])
        }
      } catch (err) {
        console.error('Fetch GL error:', err)
        setError('Failed to fetch GL data.')
        setAllRows([emptyRow()])
      } finally {
        setLoading(false)
      }
    } else {
      setAllRows([emptyRow()])
    }

    setViewMode(option as 'create' | 'import')
    setPage(1)
  }, [option])

  // ── Update row ─────────────────────────────────────────────
  const updateRow = useCallback((id: string, field: keyof CostGroupRow, value: string) => {
    setAllRows(prev => prev.map(r => {
      if (r.id !== id) return r
      const updated = { ...r, [field]: value }
      updated.flag = computeFlag(updated)
      return updated
    }))
  }, [])

  // ── Add row ────────────────────────────────────────────────
  const addRow = useCallback(() => {
    setAllRows(prev => {
      const updated = [...prev, emptyRow()]
      setPage(Math.ceil(updated.length / ROWS_PER_PAGE))
      return updated
    })
  }, [])

  // ── Delete selected ────────────────────────────────────────
  const deleteSelected = useCallback(() => {
    if (!selectedId) { alert('Please select a row.'); return }
    if (!confirm('Delete this row?')) return
    setAllRows(prev => {
      const updated = prev.filter(r => r.id !== selectedId)
      const newTotal = Math.max(1, Math.ceil(updated.length / ROWS_PER_PAGE))
      setPage(p => Math.min(p, newTotal))
      return updated
    })
    setSelectedId(null)
  }, [selectedId])

  // ── Clear all ──────────────────────────────────────────────
  const clearAll = useCallback(() => {
    if (!confirm('Clear all rows?')) return
    setAllRows([emptyRow()])
    setSelectedId(null)
    setPage(1)
  }, [])

  // ── Save to DB ─────────────────────────────────────────────
  const saveAll = useCallback(async () => {
    if (!confirm('Save all to database?')) return
    const valid = allRows.filter(r => r.flag === 'Green Flag')
    if (valid.length === 0) { alert('No complete rows to save.'); return }
    setLoading(true)
    try {
      const data = await saveCostGroup(valid, extraAmountCols)
      if (data.message) {
        setSuccessMsg(`✅ ${data.message}`)
        setTimeout(() => setSuccessMsg(''), 3000)
      } else {
        setError(data.error || 'Save failed')
      }
    } catch { setError('Network error.') }
    finally { setLoading(false) }
  }, [allRows, extraAmountCols])

  // ── Import CSV ─────────────────────────────────────────────
  const importCSV = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const { rows, extraAmountCols: parsedExtraAmountCols } = parseCostGroupCSV(reader.result as string)
      if (rows.length === 0) { alert('No valid data found.'); return }
      setExtraAmountCols(parsedExtraAmountCols)
      setAllRows(rows)
      setPage(1)
      setSelectedId(null)
    }
    reader.readAsText(file)
  }, [])

  // ── Export CSV ─────────────────────────────────────────────
  const exportCSV = useCallback(() => exportCostGroupCSV(allRows), [allRows])

  // ── Add Amount Column ─────────────────────────────────────
  const addAmountCol = useCallback(() => {
    const colNum = extraAmountCols.length + 2
    setExtraAmountCols(prev => [...prev, `Amount ${colNum}`])
    // Add empty amount field to all rows
    setAllRows(prev => prev.map(r => ({
      ...r,
      [`amount_${colNum}`]: '',
    })))
  }, [extraAmountCols.length])

  return {
    option, setOption, viewMode, handleProceed,
    allRows, pageData, page, setPage, totalPages,
    selectedId, setSelectedId,
    loading, error, successMsg,
    updateRow, addRow, deleteSelected, clearAll,
    saveAll, importCSV, exportCSV,
    extraAmountCols, addAmountCol,
    ROWS_PER_PAGE,
  }
}