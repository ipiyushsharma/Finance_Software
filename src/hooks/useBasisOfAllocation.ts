// Path: src/hooks/useBasisOfAllocation.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { CostCenterHead, AllocationBase, AllocationRow } from '../types/allocation'
import {
  fetchCostCentersByHead, fetchVariableParents,
  saveBasisAllocations, storeParent,
} from '../services/allocation'

export const useBasisOfAllocation = () => {
  const navigate = useNavigate()

  const [selectedHead, setSelectedHead] = useState<CostCenterHead>('')
  const [rows, setRows] = useState<AllocationRow[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // ── Load cost centers when head changes ──────────────────
  useEffect(() => {
    if (!selectedHead) { setRows([]); return }

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [costCenters, variableParents] = await Promise.all([
          fetchCostCentersByHead(selectedHead),
          fetchVariableParents(),
        ])

        const mapped: AllocationRow[] = costCenters.map((cc: AllocationRow) => {
          // Restore base if variable data exists for this cost center
          const match = variableParents.find(
            (vp: { parent_code: string; head: string; parent_base: string }) =>
              vp.parent_code === cc.code && vp.head === selectedHead
          )
          return {
            ...cc,
            base: (match?.parent_base || '') as AllocationBase,
          }
        })
        setRows(mapped)
      } catch {
        setError('Error loading cost centers.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [selectedHead])

  // ── Base select → auto navigate to variable page ─────────
  const handleBaseSelect = useCallback(async (id: number, base: AllocationBase) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, base } : r))

    if (!base) return

    const row = rows.find(r => r.id === id)
    if (!row) return

    // Store parent info for variable page
    storeParent({
      code: row.code,
      name: row.name,
      head: row.head,
      base,
      additional_info: row.additional_info,
    })

    navigate('/basis-of-allocation/variable')
  }, [rows, navigate])

  // ── Edit button → navigate to variable page ───────────────
  const handleEdit = useCallback((id: number) => {
    const row = rows.find(r => r.id === id)
    if (!row || !row.base) return

    storeParent({
      code: row.code,
      name: row.name,
      head: row.head,
      base: row.base,
      additional_info: row.additional_info,
    })

    navigate('/basis-of-allocation/variable')
  }, [rows, navigate])

  // ── Save ─────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!confirm('Are you sure you want to save the basis allocations?')) return

    const toSave = rows
      .filter(r => r.base)
      .map(r => ({
        cost_center_id: r.id,
        code: r.code,
        name: r.name,
        head: r.head,
        additional_info: r.additional_info,
        base: r.base,
        flag: 'Green Flag',
      }))

    if (toSave.length === 0) { alert('Please select base for at least one cost center.'); return }

    try {
      const data = await saveBasisAllocations(toSave)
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

  // ── Delete selected ───────────────────────────────────────
  const handleDelete = useCallback(() => {
    if (selectedId === null) { alert('Please select a row to delete.'); return }
    if (!confirm('Are you sure you want to delete this row?')) return
    setRows(prev => prev.filter(r => r.id !== selectedId))
    setSelectedId(null)
  }, [selectedId])

  return {
    selectedHead, setSelectedHead,
    rows, selectedId, setSelectedId,
    loading, error, successMsg,
    handleBaseSelect, handleEdit, handleSave, handleDelete,
  }
}