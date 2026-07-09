// Path: src/hooks/useBasisOfApportionment.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import type { BasisAllocationRecord } from '../types/allocation'
import { fetchBasisAllocations, saveBasisApportionment } from '../services/allocation'

const HEAD_ORDER: Record<string, number> = {
  'Cost Pool': 1, 'Support Center': 2, 'Utility': 3, 'Production': 4,
}

interface ApportionRow extends BasisAllocationRecord {
  variable_of_bases: string
  percent_variable_of_bases: string
}

const recalcPercents = (rows: ApportionRow[]): ApportionRow[] => {
  const total = rows.reduce((sum, r) => sum + (parseFloat(r.variable_of_bases) || 0), 0)
  let running = 0
  const validRows = rows.filter(r => r.variable_of_bases.trim() !== '')

  return rows.map(row => {
    if (row.variable_of_bases.trim() === '') return { ...row, percent_variable_of_bases: '' }

    const val = parseFloat(row.variable_of_bases) || 0
    if (total === 0) return { ...row, percent_variable_of_bases: '0%' }

    const isLast = validRows[validRows.length - 1]?.id === row.id
    let pct: number
    if (isLast) { pct = 100 - running }
    else { pct = Math.round((val / total) * 100); running += pct }

    return { ...row, percent_variable_of_bases: `${pct}%` }
  })
}

export const useBasisOfApportionment = () => {
  const [rows, setRows] = useState<ApportionRow[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // ── Load on mount ────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchBasisAllocations()
        const sorted = [...data].sort(
          (a, b) => (HEAD_ORDER[a.head] || 99) - (HEAD_ORDER[b.head] || 99)
        )
        setRows(sorted.map(r => ({
          ...r,
          variable_of_bases: r.variable_of_bases || '',
          percent_variable_of_bases: r.percent_variable_of_bases || '',
        })))
      } catch {
        setError('Error loading basis allocations.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Update variable + recalc % ────────────────────────────
  const updateVariable = useCallback((id: number, value: string) => {
    setRows(prev => recalcPercents(prev.map(r => r.id === id ? { ...r, variable_of_bases: value } : r)))
  }, [])

  // ── Delete selected ───────────────────────────────────────
  const handleDelete = useCallback(() => {
    if (!selectedId) { alert('Please select a row.'); return }
    if (!confirm('Are you sure you want to delete this row?')) return
    setRows(prev => recalcPercents(prev.filter(r => r.id !== selectedId)))
    setSelectedId(null)
  }, [selectedId])

  // ── Save ─────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!confirm('Are you sure you want to save the basis apportionment?')) return

    const complete = rows.filter(r => r.variable_of_bases && r.percent_variable_of_bases)
    const hasIncomplete = rows.some(r => !r.variable_of_bases || !r.percent_variable_of_bases)

    if (complete.length === 0) {
      alert('No complete rows to save. Please fill in Variable of Bases for at least one row.')
      return
    }

    if (hasIncomplete) {
      alert('Some rows are incomplete. Only complete rows will be saved.')
    }

    const toSave = complete.map(r => ({
      basis_allocation_id: r.id,
      base_code: r.base_code,
      base_name: r.base,
      head: r.head,
      code: r.code,
      name: r.name,
      additional_info: r.additional_info,
      variable_of_bases: r.variable_of_bases,
      percent_variable_of_bases: r.percent_variable_of_bases,
      flag: 'Green Flag',
    }))

    try {
      const data = await saveBasisApportionment(toSave)
      if (data.message) {
        setSuccessMsg('✅ Saved successfully!')
        setTimeout(() => setSuccessMsg(''), 3000)
      } else {
        setError(data.error || 'Save failed')
      }
    } catch {
      setError('Network error while saving.')
    }
  }, [rows])

  return {
    rows, selectedId, setSelectedId,
    loading, error, successMsg,
    updateVariable, handleDelete, handleSave,
  }
}