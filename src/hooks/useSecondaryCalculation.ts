// Path: src/hooks/useSecondaryCalculation.ts

import { useState, useEffect, useCallback, } from 'react'
import { useNavigate } from 'react-router-dom'
import type { SecondaryCalcRow, SelectedParentAllocation } from '../types/secondaryAllocation'
import {
  fetchSavedPrimaryDistribution,
  fetchSecondaryCalculation,
  saveSecondaryCalculation,
  getStoredSelectedParent,
  exportSecondaryCalcCSV,
} from '../services/secondaryAllocation'

const ROWS_PER_PAGE = 60

const computeFlag = (row: SecondaryCalcRow): 'Green Flag' | 'Red Flag' =>
  row.variable_of_bases.trim() !== '' && row.percent_variable_of_bases.trim() !== ''
    ? 'Green Flag'
    : 'Red Flag'

export const useSecondaryCalculation = () => {
  const navigate = useNavigate()

  const [parent, setParent] = useState<SelectedParentAllocation | null>(null)
  const [allRows, setAllRows] = useState<SecondaryCalcRow[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [selectedCode, setSelectedCode] = useState<string | null>(null)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(allRows.length / ROWS_PER_PAGE))
  const pageData = allRows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  // ── Totals ────────────────────────────────────────────────
  const totalVariable = allRows.reduce(
    (sum, r) => sum + (parseFloat(r.variable_of_bases) || 0), 0
  )
  const totalPercent = allRows.reduce(
    (sum, r) => sum + (parseFloat(r.percent_variable_of_bases.replace('%', '')) || 0), 0
  )

  // ── Load on mount ─────────────────────────────────────────
  useEffect(() => {
    const stored = getStoredSelectedParent()
    if (!stored) {
      navigate('/secondary-allocation')
      return
    }
    setParent(stored)
    loadData(stored)
  }, [navigate])

  const loadData = async (stored: SelectedParentAllocation) => {
    setLoading(true)
    setError('')
    try {
      // Load all cost centers from primary distribution
      const distData = await fetchSavedPrimaryDistribution()

      const seen = new Set<string>()
      const baseRows: SecondaryCalcRow[] = []

      for (const item of distData) {
        const code = item.cc_code || ''
        if (!code || seen.has(code)) continue
        seen.add(code)

        baseRows.push({
          head: item.cc_head || '',
          code,
          name: item.cc_name || '',
          dept: item.cc_dept || '',
          variable_of_bases: '',
          percent_variable_of_bases: '',
          flag: 'Red Flag',
        })
      }

      baseRows.sort((a, b) =>
        a.head !== b.head ? a.head.localeCompare(b.head) : a.code.localeCompare(b.code)
      )

      if (stored.isEdit) {
        // Edit mode — overlay saved data onto base rows
        const savedData = await fetchSecondaryCalculation(stored.code)
        const savedMap = new Map<string, { variable: string; percent: string; flag: string }>()

        for (const s of savedData) {
          savedMap.set(s.cost_center_code, {
            variable: s.variable_of_bases || '',
            percent: s.percent_variable_of_bases
              ? `${s.percent_variable_of_bases}%`
              : '',
            flag: s.flag || 'Red Flag',
          })
        }

        const mergedRows = baseRows.map(r => {
          const saved = savedMap.get(r.code)
          if (saved) {
            return {
              ...r,
              variable_of_bases: saved.variable,
              percent_variable_of_bases: saved.percent,
              flag: saved.flag as 'Green Flag' | 'Red Flag',
            }
          }
          return r
        })

        setAllRows(mergedRows)
      } else {
        // Fresh table — blank inputs
        setAllRows(baseRows)
      }
    } catch (err) {
      setError('Error loading data. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // ── Update variable_of_bases → recalculate all percentages ─
  const updateVariable = useCallback((code: string, value: string) => {
    setAllRows(prev => {
      const updated = prev.map(r =>
        r.code === code ? { ...r, variable_of_bases: value } : r
      )
      return recalcPercentages(updated)
    })
  }, [])

  // ── Recalculate percentages for all rows ──────────────────
  const recalcPercentages = (rows: SecondaryCalcRow[]): SecondaryCalcRow[] => {
    const total = rows.reduce((sum, r) => sum + (parseFloat(r.variable_of_bases) || 0), 0)

    return rows.map(r => {
      if (r.variable_of_bases.trim() === '') {
        return { ...r, percent_variable_of_bases: '', flag: computeFlag({ ...r, percent_variable_of_bases: '' }) }
      }
      
      const val = parseFloat(r.variable_of_bases) || 0
      let pct = ''
      if (total === 0) {
        pct = '0%'
      } else {
        pct = ((val / total) * 100).toFixed(15) + '%'
      }
      
      const updated = { ...r, percent_variable_of_bases: pct }
      return { ...updated, flag: computeFlag(updated) }
    })
  }

  // ── Save ──────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!parent) return
    if (!confirm('Save secondary calculation data?')) return

    setSaving(true)
    setError('')
    try {
      const result = await saveSecondaryCalculation(parent, allRows)
      if (result.message) {
        setSuccessMsg('✅ Saved successfully!')
        setTimeout(() => {
          setSuccessMsg('')
          navigate('/secondary-allocation')
        }, 1500)
      } else {
        setError(result.error || 'Save failed')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setSaving(false)
    }
  }, [parent, allRows, navigate])

  // ── Export CSV ────────────────────────────────────────────
  const handleExport = useCallback(() => {
    if (!parent) return
    exportSecondaryCalcCSV(allRows, parent)
  }, [allRows, parent])

  // ── Import CSV ────────────────────────────────────────────
  const handleImport = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const csv = reader.result as string
      const lines = csv.split('\n').filter(l => l.trim() && !l.startsWith('#'))
      if (lines.length < 2) return

      const dataLines = lines.slice(1)
      setAllRows(prev => {
        const updated = prev.map(row => {
          const found = dataLines.find(line => {
            const cells = line.split(',')
            return cells[1]?.replace(/"/g, '').trim() === row.code
          })
          if (!found) return row
          const cells = found.split(',')
          const variable = cells[4]?.replace(/"/g, '').trim() || ''
          const percent = cells[5]?.replace(/"/g, '').trim() || ''
          const updated = { ...row, variable_of_bases: variable, percent_variable_of_bases: percent }
          return { ...updated, flag: computeFlag(updated) }
        })
        return recalcPercentages(updated)
      })
    }
    reader.readAsText(file)
  }, [])

  // ── Delete selected row ───────────────────────────────────
  const handleDelete = useCallback(() => {
    if (!selectedCode) { alert('Please select a row first.'); return }
    if (!confirm('Delete this row?')) return
    setAllRows(prev => {
      const updated = prev.filter(r => r.code !== selectedCode)
      return recalcPercentages(updated)
    })
    setSelectedCode(null)
  }, [selectedCode])

  return {
    parent,
    allRows,
    pageData,
    currentPage,
    setCurrentPage,
    totalPages,
    loading,
    saving,
    error,
    successMsg,
    selectedCode,
    setSelectedCode,
    totalVariable,
    totalPercent,
    ROWS_PER_PAGE,
    updateVariable,
    handleSave,
    handleExport,
    handleImport,
    handleDelete,
  }
}