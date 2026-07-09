import { useCallback, useState } from 'react'
import type {
  CostGroupWithCostCenterOption,
  CostGroupWithCostCenterRow,
} from '../types/costGroupWithCostCenter'
import {
  exportCostGroupWithCostCenterCSV,
  parseCostGroupWithCostCenterCSV,
  saveCostGroupWithCostCenter,
} from '../services/costGroupWithCostCenter'

const ROWS_PER_PAGE = 50

const genId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2)

const computeFlag = (r: Partial<CostGroupWithCostCenterRow>): 'Green Flag' | 'Red Flag' =>
  r.cost_center_code && r.cost_center_name && r.cost_center_head && r.cost_center_dept && r.cost_group
    ? 'Green Flag'
    : 'Red Flag'

const emptyRow = (): CostGroupWithCostCenterRow => ({
  id: genId(),
  cost_center_code: '',
  cost_center_name: '',
  cost_center_head: '',
  cost_center_dept: '',
  cost_group: '',
  sub_cost_group: '',
  flag: 'Red Flag',
})

export const useCostGroupWithCostCenter = () => {
  const [option, setOption] = useState<CostGroupWithCostCenterOption>('')
  const [viewMode, setViewMode] = useState<'option' | 'create' | 'import'>('option')
  const [allRows, setAllRows] = useState<CostGroupWithCostCenterRow[]>([emptyRow()])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [extraCols, setExtraCols] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [page, setPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(allRows.length / ROWS_PER_PAGE))
  const pageData = allRows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  const handleProceed = useCallback(() => {
    if (!option) {
      alert('Please select an option.')
      return
    }
    if (!confirm('Are you sure you want to proceed?')) return
    setViewMode(option as 'create' | 'import')
    setPage(1)
  }, [option])

  const updateRow = useCallback((id: string, field: keyof CostGroupWithCostCenterRow, value: string) => {
    setAllRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        const updated = { ...r, [field]: value }
        updated.flag = computeFlag(updated)
        return updated
      })
    )
  }, [])

  const addRow = useCallback(() => {
    setAllRows((prev) => {
      const updated = [...prev, emptyRow()]
      setPage(Math.ceil(updated.length / ROWS_PER_PAGE))
      return updated
    })
  }, [])

  const addExtraCol = useCallback(() => {
    const colNum = extraCols.length + 1
    const header = `Extra ${colNum}`
    setExtraCols((prev) => [...prev, header])
    setAllRows((prev) =>
      prev.map((r) => ({
        ...r,
        [`extra_${colNum}`]: '',
      }))
    )
  }, [extraCols.length])

  const deleteSelected = useCallback(() => {
    if (!selectedId) {
      alert('Please select a row.')
      return
    }
    if (!confirm('Delete this row?')) return
    setAllRows((prev) => {
      const updated = prev.filter((r) => r.id !== selectedId)
      const newTotal = Math.max(1, Math.ceil(updated.length / ROWS_PER_PAGE))
      setPage((p) => Math.min(p, newTotal))
      return updated.length > 0 ? updated : [emptyRow()]
    })
    setSelectedId(null)
  }, [selectedId])

  const clearAll = useCallback(() => {
    if (!confirm('Clear all rows?')) return
    setAllRows([emptyRow()])
    setSelectedId(null)
    setPage(1)
    setExtraCols([])
  }, [])

  const saveAll = useCallback(async () => {
    if (!confirm('Save all to database?')) return
    const valid = allRows.filter((r) => r.flag === 'Green Flag')
    if (valid.length === 0) {
      alert('No complete rows to save.')
      return
    }
    setLoading(true)
    try {
      const data = await saveCostGroupWithCostCenter(valid, extraCols)
      if (data.message) {
        setSuccessMsg(`✅ ${data.message}`)
        setTimeout(() => setSuccessMsg(''), 3000)
      } else {
        setError(data.error || 'Save failed')
      }
    } catch {
      setError('Network error.')
    } finally {
      setLoading(false)
    }
  }, [allRows, extraCols])

  const importCSV = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const { rows, extraColumns } = parseCostGroupWithCostCenterCSV(reader.result as string)
      if (rows.length === 0) {
        alert('No valid data found.')
        return
      }
      setAllRows(rows)
      setExtraCols(extraColumns)
      setPage(1)
      setSelectedId(null)
    }
    reader.readAsText(file)
  }, [])

  const exportCSV = useCallback(() => exportCostGroupWithCostCenterCSV(allRows, extraCols), [allRows, extraCols])

  return {
    option,
    setOption,
    viewMode,
    handleProceed,
    allRows,
    pageData,
    page,
    setPage,
    totalPages,
    selectedId,
    setSelectedId,
    loading,
    error,
    successMsg,
    updateRow,
    addRow,
    deleteSelected,
    clearAll,
    saveAll,
    importCSV,
    exportCSV,
    extraCols,
    addExtraCol,
    ROWS_PER_PAGE,
  }
}
