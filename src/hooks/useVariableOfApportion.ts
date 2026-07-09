// Path: src/hooks/useVariableOfApportion.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { VariableRow, SelectedParent } from '../types/allocation'
import {
  fetchVariableByHeadBase, fetchAllCostCenters,
  saveVariableApportionment, getStoredParent, clearStoredParent,
} from '../services/allocation'

// ── Auto-calculate percentages ────────────────────────────
const recalcPercents = (rows: VariableRow[]): VariableRow[] => {
  const editableRows = rows.filter(r => !r.isParent)
  const total = editableRows.reduce((sum, r) => sum + (parseFloat(r.variable_of_bases) || 0), 0)

  const lastValidIdx = editableRows.reduce((lastIdx, r, idx) => r.variable_of_bases.trim() !== '' ? idx : lastIdx, -1)
  let runningTotal = 0

  return rows.map((row) => {
    if (row.isParent) return row
    if (row.variable_of_bases.trim() === '') {
      return { ...row, percent_variable_of_bases: '', flag: 'Red Flag' }
    }

    const val = parseFloat(row.variable_of_bases) || 0
    let pctStr = ''

    if (total === 0) {
      pctStr = '0%'
    } else {
      const editableIdx = editableRows.findIndex(r => r.code === row.code)
      const isLast = editableIdx === lastValidIdx

      let pct: number
      if (isLast) {
        pct = 100 - runningTotal
      } else {
        pct = Math.round((val / total) * 100)
        runningTotal += pct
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

export const useVariableOfApportion = () => {
  const navigate = useNavigate()

  const [parent, setParent] = useState<SelectedParent | null>(null)
  const [rows, setRows] = useState<VariableRow[]>([])
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── Load on mount ────────────────────────────────────────
  useEffect(() => {
    const stored = getStoredParent()
    if (!stored) { navigate('/basis-of-allocation'); return }

    setParent(stored)

    const load = async () => {
      setLoading(true)
      try {
        // Check existing data first
        const existing = await fetchVariableByHeadBase(stored.head, stored.base)

        if (existing.length > 0) {
          // Populate with existing data
          const parentRow: VariableRow = {
            head: stored.head, code: stored.code, name: stored.name,
            additional_info: stored.additional_info,
            variable_of_bases: '', percent_variable_of_bases: '',
            flag: 'Red Flag', isParent: true,
          }
          const childRows: VariableRow[] = existing.map((item: VariableRow) => ({
            head: item.head, code: item.code, name: item.name,
            additional_info: item.additional_info || '',
            variable_of_bases: item.variable_of_bases || '',
            percent_variable_of_bases: item.percent_variable_of_bases || '',
            flag: (item.variable_of_bases && item.percent_variable_of_bases) ? 'Green Flag' : 'Red Flag',
          }))
          setRows(recalcPercents([parentRow, ...childRows]))
        } else {
          // Load all cost centers fresh
          const allCC = await fetchAllCostCenters()
          const parentRow: VariableRow = {
            head: stored.head, code: stored.code, name: stored.name,
            additional_info: stored.additional_info,
            variable_of_bases: '', percent_variable_of_bases: '',
            flag: 'Red Flag', isParent: true,
          }
          const childRows: VariableRow[] = allCC
            .filter((cc: { code: string }) => cc.code !== stored.code)
            .map((cc: { head: string; code: string; name: string; additional_info: string }) => ({
              head: cc.head, code: cc.code, name: cc.name,
              additional_info: cc.additional_info || '',
              variable_of_bases: '', percent_variable_of_bases: '',
              flag: 'Red Flag' as const,
            }))
          setRows([parentRow, ...childRows])
        }
      } catch {
        setError('Error loading data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [navigate])

  // ── Update variable value + recalc % ────────────────────
  const updateVariable = useCallback((code: string, value: string) => {
    setRows(prev => {
      const updated = prev.map(r => r.code === code ? { ...r, variable_of_bases: value } : r)
      return recalcPercents(updated)
    })
  }, [])

  // ── Delete selected ───────────────────────────────────────
  const handleDelete = useCallback(() => {
    if (!selectedCode) { alert('Please select a row to delete.'); return }
    if (!confirm('Are you sure you want to delete this row?')) return
    setRows(prev => recalcPercents(prev.filter(r => r.code !== selectedCode)))
    setSelectedCode(null)
  }, [selectedCode])

  // ── Save ─────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!parent) return
    if (!confirm('Are you sure you want to save the variable of apportionment?')) return

    const toSave = rows
      .filter(r => !r.isParent && r.variable_of_bases && r.percent_variable_of_bases)
      .map(r => ({
        head: r.head, code: r.code, name: r.name,
        additional_info: r.additional_info,
        variable_of_bases: r.variable_of_bases,
        percent_variable_of_bases: r.percent_variable_of_bases,
        flag: 'Green Flag',
      }))

    if (toSave.length === 0) {
      alert('No complete rows to save. Please fill in Variable of Bases.')
      return
    }

    try {
      const data = await saveVariableApportionment(toSave, [parent])
      if (data.message) {
        clearStoredParent()
        alert('✅ Variable apportionment saved successfully!')
        navigate('/basis-of-allocation')
      } else {
        alert('Error: ' + (data.error || 'Save failed'))
      }
    } catch {
      alert('Network error while saving.')
    }
  }, [rows, parent, navigate])

  return {
    parent, rows, selectedCode, setSelectedCode,
    loading, error,
    updateVariable, handleDelete, handleSave,
  }
}