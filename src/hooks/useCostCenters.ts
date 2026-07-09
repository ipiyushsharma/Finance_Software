// Path: src/hooks/useCostCenters.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import type { CostCenter, ViewMode, CostCenterHead, DashboardSelections } from '../types/costCenter'
import { computeFlag, createEmptyCostCenter, parseCSVToCostCenters, exportCostCentersToCSV } from '../utils/costCenterHelpers'
import { fetchCostCenters, saveCostCenters } from '../services/costCenter'

const getLoc = (key: string, fallback = '') => {
  try { return localStorage.getItem(key) || fallback } catch { return fallback }
}

const ROWS_PER_PAGE = 50

export const useCostCenters = () => {
  const cin = getLoc('cin')

  // ── View state ───────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('option')
  const [selectedOption, setSelectedOption] = useState<'create' | 'import' | ''>('')

  // ── Data state ───────────────────────────────────────────
  const [costCenters, setCostCenters] = useState<CostCenter[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  // ── Form state (for create mode) ─────────────────────────
  const [newCode, setNewCode] = useState('')
  const [newName, setNewName] = useState('')
  const [newHead, setNewHead] = useState<CostCenterHead>('')

  // ── Dashboard info ───────────────────────────────────────
  const [dashboardInfo] = useState<DashboardSelections>({
    location: getLoc('selectedLocation', '-'),
    period: getLoc('selectedPeriodFrom') && getLoc('selectedPeriodTo')
      ? `${getLoc('selectedPeriodFrom')} to ${getLoc('selectedPeriodTo')}`
      : '-',
    financial: getLoc('selectedFinancialReporting', '-'),
  })

  // ── Loading / error state ─────────────────────────────────
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [duplicateModal, setDuplicateModal] = useState<string[]>([])

  // ── Load existing cost centers from backend ───────────────
  useEffect(() => {
    if (!cin) return
    const load = async () => {
      try {
        const data = await fetchCostCenters(cin)
        if (data.length > 0) setCostCenters(data)
      } catch { /* ignore — empty state is fine */ }
    }
    load()
  }, [cin])

  // ── Pagination ────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(costCenters.length / ROWS_PER_PAGE))
  const pageData = costCenters.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  // ── Proceed from option screen ────────────────────────────
  const proceed = useCallback(() => {
    if (!selectedOption) { alert('Please select an option.'); return }
    if (!confirm('Are you sure you want to proceed with this option?')) return
    setViewMode(selectedOption === 'import' ? 'import' : 'create')
    setCostCenters([])
  }, [selectedOption])

  // ── Add cost center (manual) ──────────────────────────────
  const addCostCenter = useCallback(() => {
    if (!newCode || !newName || !newHead) { alert('Please fill in Code, Name, and select Type.'); return }

    // Duplicate check
    if (costCenters.some(cc => cc.code === newCode)) {
      setDuplicateModal([newCode]); return
    }

    if (!confirm('Are you sure you want to add this cost center?')) return

    const newCC: CostCenter = {
      ...createEmptyCostCenter(),
      code: newCode, name: newName, head: newHead,
      flag: computeFlag({ code: newCode, name: newName, head: newHead }),
    }
    setCostCenters(prev => [...prev, newCC])
    setNewCode(''); setNewName(''); setNewHead('')
  }, [newCode, newName, newHead, costCenters])

  // ── Update cell (inline edit) ─────────────────────────────
  const updateCell = useCallback((id: string, field: keyof CostCenter, value: string) => {
    setCostCenters(prev => prev.map(cc => {
      if (cc.id !== id) return cc
      const updated = { ...cc, [field]: value }
      updated.flag = computeFlag(updated)
      return updated
    }))
  }, [])

  // ── Toggle edit mode ──────────────────────────────────────
  const startEdit = useCallback(() => {
    if (!selectedId) { alert('Please select a row to edit.'); return }
    if (!confirm('Are you sure you want to edit this row?')) return
    setCostCenters(prev => prev.map(cc => ({
      ...cc, isEditing: cc.id === selectedId ? true : cc.isEditing,
    })))
  }, [selectedId])

  const saveRow = useCallback((id: string) => {
    setCostCenters(prev => prev.map(cc => {
      if (cc.id !== id) return cc
      return { ...cc, isEditing: false, flag: computeFlag(cc) }
    }))
    setSelectedId(null)
  }, [])

  // ── Delete selected ───────────────────────────────────────
  const deleteSelected = useCallback(() => {
    if (!selectedId) { alert('Please select a row to delete.'); return }
    if (!confirm('Are you sure you want to delete this row?')) return
    setCostCenters(prev => prev.filter(cc => cc.id !== selectedId))
    setSelectedId(null)
  }, [selectedId])

  // ── Clear all ─────────────────────────────────────────────
  const clearAll = useCallback(() => {
    if (!confirm('Are you sure you want to clear all cost centers?')) return
    setCostCenters([])
    setSelectedId(null)
  }, [])

  // ── Save all to backend ───────────────────────────────────
  const saveAll = useCallback(async () => {
    if (!cin) { alert('CIN not found. Please login again.'); return }
    if (!confirm('Are you sure you want to save changes?')) return

    // Check duplicates
    const codes = costCenters.map(cc => cc.code)
    const dups = codes.filter((c, i) => codes.indexOf(c) !== i)
    if (dups.length > 0) { setDuplicateModal([...new Set(dups)]); return }

    setLoading(true)
    setError('')
    try {
      const selections = {
        location: getLoc('selectedLocation', '-'),
        periodFrom: getLoc('selectedPeriodFrom', null),
        periodTo: getLoc('selectedPeriodTo', null),
        financial: getLoc('selectedFinancialReporting', '-'),
      }
      const res = await saveCostCenters(cin, costCenters, selections)
      if (res.message) {
        setSuccessMsg('Cost centers saved successfully!')
        setTimeout(() => setSuccessMsg(''), 3000)
      } else if (res.duplicates) {
        setDuplicateModal(res.duplicates)
      } else {
        setError(res.error || 'Save failed')
      }
    } catch {
      setError('Network error while saving')
    } finally {
      setLoading(false)
    }
  }, [cin, costCenters])

  // ── CSV Import ────────────────────────────────────────────
  const importCSV = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const { data, duplicates } = parseCSVToCostCenters(reader.result as string)
      if (duplicates.length > 0) { setDuplicateModal(duplicates); return }
      setCostCenters(data)
      setCurrentPage(1)
    }
    reader.readAsText(file)
  }, [])

  // ── Export CSV ────────────────────────────────────────────
  const exportCSV = useCallback(() => exportCostCentersToCSV(costCenters), [costCenters])

  return {
    // State
    viewMode, selectedOption, setSelectedOption,
    costCenters, selectedId, setSelectedId,
    pageData, currentPage, setCurrentPage, totalPages, ROWS_PER_PAGE,
    newCode, setNewCode, newName, setNewName, newHead, setNewHead,
    dashboardInfo, loading, error, successMsg, duplicateModal, setDuplicateModal,
    // Actions
    proceed, addCostCenter, updateCell,
    startEdit, saveRow, deleteSelected, clearAll, saveAll,
    importCSV, exportCSV,
  }
}