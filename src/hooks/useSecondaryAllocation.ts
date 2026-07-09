// Path: src/hooks/useSecondaryAllocation.ts

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import type {
  SecondaryCostCenterRow,
  SavedSecondaryParent,
  AllocationBase,
} from '../types/secondaryAllocation'
import {
  fetchSavedPrimaryDistribution,
  fetchSavedSecondaryParents,
  storeSelectedParent,
  exportSecondaryAllocationCSV,
} from '../services/secondaryAllocation'

const ROWS_PER_PAGE = 60

export const useSecondaryAllocation = () => {
  const navigate = useNavigate()

  const [allRows, setAllRows] = useState<SecondaryCostCenterRow[]>([])
  const [savedParents, setSavedParents] = useState<SavedSecondaryParent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(allRows.length / ROWS_PER_PAGE))
  const pageData = allRows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  // ── Load data on mount ────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [distData, parentsData] = await Promise.all([
          fetchSavedPrimaryDistribution(),
          fetchSavedSecondaryParents(),
        ])

        setSavedParents(parentsData)

        // Unique cost centers from PrimaryDistribution
        const seen = new Set<string>()
        const rows: SecondaryCostCenterRow[] = []

        for (const item of distData) {
          const code = item.cc_code || ''
          if (!code || seen.has(code)) continue
          seen.add(code)

          // Check if this cc already has secondary calc saved
          const alreadySaved = parentsData.find(
            (p: SavedSecondaryParent) => p.code === code
          )

          rows.push({
            head: item.cc_head || '',
            code,
            name: item.cc_name || '',
            dept: item.cc_dept || '',
            amount: parseFloat(String(item.cc_column_parent_total || item.cc_column_total || '0')),
            base: (alreadySaved?.base as AllocationBase) || '',
            flag: alreadySaved ? 'Green Flag' : 'Red Flag',
          })
        }

        // Sort by head then code
        rows.sort((a, b) =>
          a.head !== b.head
            ? a.head.localeCompare(b.head)
            : a.code.localeCompare(b.code)
        )

        setAllRows(rows)
      } catch (err) {
        setError('Error loading data. Please try again.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Base select → navigate to secondary calculation ───────
  const handleBaseSelect = useCallback(
    (code: string, base: AllocationBase) => {
      setAllRows(prev =>
        prev.map(r =>
          r.code === code
            ? { ...r, base, flag: base ? 'Green Flag' : 'Red Flag' }
            : r
        )
      )

      if (!base) return

      const row = allRows.find(r => r.code === code)
      if (!row) return

      storeSelectedParent({
        head: row.head,
        code: row.code,
        name: row.name,
        base,
        amount: row.amount,
        isEdit: false,
      })

      navigate('/secondary-allocation/calculate')
    },
    [allRows, navigate]
  )

  // ── Edit button → navigate with isEdit: true ──────────────
  const handleEdit = useCallback(
    (code: string) => {
      const row = allRows.find(r => r.code === code)
      if (!row) return

      storeSelectedParent({
        head: row.head,
        code: row.code,
        name: row.name,
        base: row.base,
        amount: row.amount,
        isEdit: true,
      })

      navigate('/secondary-allocation/calculate')
    },
    [allRows, navigate]
  )

  // ── Delete row (client-side only) ─────────────────────────
  const handleDelete = useCallback((code: string) => {
    if (!confirm('Are you sure you want to remove this cost center?')) return
    setAllRows(prev => {
      const updated = prev.filter(r => r.code !== code)
      const newTotal = Math.max(1, Math.ceil(updated.length / ROWS_PER_PAGE))
      setCurrentPage(p => Math.min(p, newTotal))
      return updated
    })
  }, [])

  // ── Export CSV ────────────────────────────────────────────
  const handleExport = useCallback(() => {
    exportSecondaryAllocationCSV(allRows)
  }, [allRows])

  return {
    allRows,
    pageData,
    currentPage,
    setCurrentPage,
    totalPages,
    savedParents,
    loading,
    error,
    ROWS_PER_PAGE,
    handleBaseSelect,
    handleEdit,
    handleDelete,
    handleExport,
  }
}