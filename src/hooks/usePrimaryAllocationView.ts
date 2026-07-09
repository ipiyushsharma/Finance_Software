// Path: src/hooks/usePrimaryAllocationView.ts
// ============================================================

import { useState, useCallback, useEffect, useMemo } from 'react'
import type {
  FixedRow, CCHeader, HeadGroup, ScrollableRow
} from '../types/primaryAllocationView'
import {
  fetchGLCostingDistribution, fetchPrimaryAllocationData,
  buildFromGLCosting, buildFromPrimaryAllocation,
  savePrimaryAllocationChunked,
} from '../services/primaryAllocationView'
import { fetchCostGroups } from '../services/costGroup'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

export const HEAD_ORDER = ['Production', 'Support Center', 'Utility', 'Cost Pool', 'Other']

export const HEAD_COLORS: Record<string, string> = {
  'PRODUCTION': '#ef4444',
  'PRODUCT': '#ef4444',
  'SUPPORT CENTER': '#3b82f6',
  'SUPPORT': '#3b82f6',
  'UTILITY': '#f97316',
  'UTILITIES': '#f97316',
  'COST POOL': '#a855f7',
  'OTHER': '#6b7280',
}

const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 75%, 35%)`;
}

export const getHeadColor = (head: string) => {
  const h = String(head || '').trim().toUpperCase()
  return HEAD_COLORS[h] || stringToColor(h)
}

const sortHeads = (groups: HeadGroup[]) => {
  return [...groups].sort((a, b) => {
    const idxA = HEAD_ORDER.indexOf(a.head)
    const idxB = HEAD_ORDER.indexOf(b.head)
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB)
  })
}

export const usePrimaryAllocationView = () => {
  const [fixedRows,    setFixedRows]    = useState<FixedRow[]>([])
  const [scrollRows,   setScrollRows]   = useState<ScrollableRow[]>([])
  const [headers,      setHeaders]      = useState<CCHeader[]>([])
  const [headGroups,   setHeadGroups]   = useState<HeadGroup[]>([])
  const [dataSource,   setDataSource]   = useState<'gl_costing' | 'primary_allocation' | ''>('')
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState('')
  const [glCount, setGlCount] = useState<number>(0)
  const [paCount, setPaCount] = useState<number>(0)
  const [saving,       setSaving]       = useState(false)
  const [saveProgress, setSaveProgress] = useState(0)
  const [successMsg,   setSuccessMsg]   = useState('')
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null)
  const [costGroupFilter, setCostGroupFilter] = useState<string>('')

  // ── Load data ──────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const costGroupResp = await fetchCostGroups()
      const costGroupRows = Array.isArray(costGroupResp)
        ? costGroupResp
        : Array.isArray(costGroupResp?.rows)
          ? costGroupResp.rows
          : []

      const costGroupByGlCode = (costGroupRows as any[]).reduce<Record<string, string>>((acc: Record<string, string>, row: any) => {
        const glCode = String(row?.gl_code || '').trim().toUpperCase()
        const costGroup = String(row?.cost_group || '').trim()
        if (glCode && costGroup && !acc[glCode]) {
          acc[glCode] = costGroup
        }
        return acc
      }, {})

      // Fetch GL Costing and Primary Allocation resiliently so one failing doesn't block the other.
      let glData: any = null
      let paData: any = null
      try { glData = await fetchGLCostingDistribution() } catch (e) { console.debug('GL Costing fetch failed', e) }
      try { paData = await fetchPrimaryAllocationData() } catch (e) { console.debug('Primary Allocation fetch failed', e) }

      const glBuilt = (glData?.data && glData.data.length > 0)
        ? buildFromGLCosting(glData.data, glData.cost_centres, glData.head_structure, costGroupByGlCode)
        : null

      const paBuilt = (paData?.data && paData.data.length > 0)
        ? buildFromPrimaryAllocation(paData.data, costGroupByGlCode)
        : null

      if (!glBuilt && !paBuilt) {
        setError('No data found. Please complete GL Costing or Primary Allocation first.')
        return
      }

      // Merge head groups (union) and build unified headers preserving head order
      const headMap = new Map<string, Map<string, any>>() // head -> ccCode -> CCHeader
      const pushHeadGroups = (hg: any[] | undefined) => {
        if (!hg) return
        hg.forEach(h => {
          if (!headMap.has(h.head)) headMap.set(h.head, new Map())
          const ccMap = headMap.get(h.head)!
          h.cost_centres.forEach((cc: any) => {
            if (!ccMap.has(cc.code)) ccMap.set(cc.code, cc)
          })
        })
      }

      pushHeadGroups(glBuilt?.headGroups)
      pushHeadGroups(paBuilt?.headGroups)

      const mergedHeadGroups = Array.from(headMap.entries()).map(([head, ccMap]) => ({ head, cost_centres: Array.from(ccMap.values()) }))
      const sortedGroups = sortHeads(mergedHeadGroups as any)
      const unifiedHeaders = sortedGroups.flatMap((g: any) => g.cost_centres.map((cc: any) => ({ ...cc, head: g.head })))

      // Build maps of rows by GL code for preference: prefer Primary Allocation over GL Costing
      const paMap = new Map<string, { fixed: any; scroll: any }>()
      if (paBuilt) {
        paBuilt.fixedRows.forEach((f, i) => paMap.set(String(f.gl_code).trim().toUpperCase(), { fixed: f, scroll: paBuilt.scrollableRows[i] }))
      }

      const glMap = new Map<string, { fixed: any; scroll: any }>()
      if (glBuilt) {
        glBuilt.fixedRows.forEach((f, i) => glMap.set(String(f.gl_code).trim().toUpperCase(), { fixed: f, scroll: glBuilt.scrollableRows[i] }))
      }

      const allGlCodes = new Set<string>([...paMap.keys(), ...glMap.keys()])

      console.debug('PrimaryAllocationView: glBuilt=', glBuilt ? glBuilt.fixedRows.length : 0,
        'paBuilt=', paBuilt ? paBuilt.fixedRows.length : 0,
        'allGlCodes=', allGlCodes.size)

      const finalFixed: any[] = []
      const finalScroll: any[] = []

      allGlCodes.forEach(glc => {
        const source = paMap.get(glc) || glMap.get(glc)
        if (!source) return
        const fixed = source.fixed
        const scroll = source.scroll

        // Build cc_amounts aligned with unified headers
        const cc_amounts: Record<string, number> = {}
        unifiedHeaders.forEach((h: any) => {
          cc_amounts[h.code] = Number(scroll?.cc_amounts?.[h.code] ?? 0)
        })

        const total = Object.values(cc_amounts).reduce((s, v) => s + (Number(v) || 0), 0)
        const glAmount = Number(fixed.amount) || 0
        const diff = Math.abs(glAmount - total)

        // Ensure cost_group comes from costGroupByGlCode (user requested)
        const mappedCG = costGroupByGlCode[String(fixed.gl_code || '').trim().toUpperCase()] || scroll?.cost_group || ''

        finalFixed.push({ ...fixed })
        finalScroll.push({
          allocation_base: scroll?.allocation_base || '',
          cost_group: mappedCG,
          cc_amounts,
          adjustment: scroll?.adjustment || '',
          total,
          checked: diff < 0.01 ? 'Match' : 'Mismatch',
        })
      })

      setFixedRows(finalFixed)
      setScrollRows(finalScroll)
      setHeaders(unifiedHeaders)
      setHeadGroups(sortedGroups)
      // If both sources exist, mark merged; otherwise reflect the single source
      if (paBuilt && glBuilt) setDataSource('primary_allocation')
      else setDataSource(paBuilt ? 'primary_allocation' : 'gl_costing')
      // expose counts for UI diagnostics
      setGlCount(glBuilt ? glBuilt.fixedRows.length : 0)
      setPaCount(paBuilt ? paBuilt.fixedRows.length : 0)
      return

      setError('No data found. Please complete GL Costing or Primary Allocation first.')
    } catch {
      setError('Error loading data. Please try again.')
      // error logged
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Update adjustment ─────────────────────────────────────
  const updateAdjustment = useCallback((rowIndex: number, value: string) => {
    setScrollRows(prev => prev.map((row, i) => {
      if (i !== rowIndex) return row
      const total = Object.values(row.cc_amounts).reduce((s: number, v: number) => s + (Number(v) || 0), 0)
        + (parseFloat(value) || 0)
      const glAmt = Number(fixedRows[i]?.amount) || 0
      const diff  = Math.abs(glAmt - total)
      return {
        ...row,
        adjustment: value,
        total,
        checked: diff < 0.01 ? 'Match' : 'Mismatch',
      }
    }))
  }, [fixedRows])

  // ── Update cost group for a row ──────────────────────────
  const updateCostGroup = useCallback((rowIndex: number, value: string) => {
    setScrollRows(prev => prev.map((row, i) =>
      i === rowIndex ? { ...row, cost_group: value } : row
    ))
  }, [])

  // ── Unique Cost Groups for Filter ──────────────────────────
  const uniqueCostGroups = useMemo(() => {
    const groups = new Set<string>()
    scrollRows.forEach(r => {
      if (r.cost_group) groups.add(r.cost_group)
    })
    return Array.from(groups).sort()
  }, [scrollRows])

  // ── Filtered Data ──────────────────────────────────────────
  const filteredData = useMemo(() => {
    if (!costGroupFilter) {
      return {
        fixed: fixedRows.map((r, i) => ({ ...r, originalIndex: i })),
        scroll: scrollRows.map((r, i) => ({ ...r, originalIndex: i }))
      }
    }
    const result: { fixed: any[], scroll: any[] } = { fixed: [], scroll: [] }
    scrollRows.forEach((row, i) => {
      if (row.cost_group === costGroupFilter) {
        result.fixed.push({ ...fixedRows[i], originalIndex: i })
        result.scroll.push({ ...row, originalIndex: i })
      }
    })
    return result
  }, [fixedRows, scrollRows, costGroupFilter])

  // ── Save ──────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (!confirm('Save primary allocation data?')) return
    const cin = getCin()
    if (!cin) { alert('CIN not found.'); return }

    // Build payload — one record per GL × CC combination
    // Compute per-CC grand totals from the visible scrollRows (respect costGroupFilter)
    const columnParentTotals: Record<string, number> = headers.reduce((acc: Record<string, number>, cc) => {
      acc[cc.code] = 0
      return acc
    }, {})

    scrollRows.forEach((row) => {
      if (costGroupFilter && row.cost_group !== costGroupFilter) return
      headers.forEach(cc => {
        columnParentTotals[cc.code] = (columnParentTotals[cc.code] || 0) + (Number(row.cc_amounts[cc.code]) || 0)
      })
    })

    const payload: object[] = []
    fixedRows.forEach((fixed, i) => {
      const scroll = scrollRows[i]
      if (!scroll) return
      headers.forEach(cc => {
        payload.push({
          gl_code:             fixed.gl_code,
          account_description: fixed.account_description,
          account_group:       fixed.account_group,
          amount:              fixed.amount,
          cost_group:          cc.head,
          cost_group_gl:       scroll.cost_group || '',
          cc_code:             cc.code,
          cc_name:             cc.name,
          cc_dept:             cc.dept,
          cc_head:             cc.head,
          cc_amount:           scroll.cc_amounts[cc.code] ?? 0,
          cc_column_total:     cc.column_total,
          cc_column_parent_total: columnParentTotals[cc.code] ?? 0,
          row_total:           scroll.total,
          adjustment:          scroll.adjustment || '0',
          checked:             scroll.checked,
        })
      })
    })

    setSaving(true)
    setSaveProgress(0)
    try {
      await savePrimaryAllocationChunked(payload, cin, (saved, total) => {
        setSaveProgress(Math.round((saved / total) * 100))
      })
      setSuccessMsg(`✅ Saved ${payload.length} records successfully!`)
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch {
      setError('Save failed. Please try again.')
    } finally {
      setSaving(false)
      setSaveProgress(0)
    }
  }, [fixedRows, scrollRows, headers])

  // ── Export CSV ────────────────────────────────────────────
  const handleExport = useCallback(() => {
    const ccCodes = headers.map(h => h.code)
    const headerRow = [
      'GL Code', 'A/C Group', 'A/C Description', 'Amount',
      'Alloc Base', 'Cost Group',
      ...ccCodes,
      'Adjustment', 'Total', 'Checked',
    ]
    const rows = fixedRows.map((fixed, i) => {
      const scroll = scrollRows[i]
      return [
        fixed.gl_code, fixed.account_group, fixed.account_description,
        fixed.amount.toFixed(2),
        scroll?.allocation_base || '', scroll?.cost_group || '',
        ...ccCodes.map(cc => (scroll?.cc_amounts[cc] ?? 0).toFixed(2)),
        scroll?.adjustment || '',
        scroll?.total.toFixed(2) || '',
        scroll?.checked || '',
      ]
    })

    const csv = [headerRow, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'primary_allocation.csv'
    a.click()
  }, [fixedRows, scrollRows, headers])

  // ── Grand totals ──────────────────────────────────────────
  const grandTotals = {
    amount: filteredData.fixed.reduce((s: number, r: any) => s + (Number(r.amount) || 0), 0),
    cc: headers.reduce((acc: Record<string, number>, cc: CCHeader) => {
      acc[cc.code] = filteredData.scroll.reduce((s: number, r: any) => s + (Number(r.cc_amounts[cc.code]) || 0), 0)
      return acc
    }, {} as Record<string, number>),
    total: filteredData.scroll.reduce((s: number, r: any) => s + (Number(r.total) || 0), 0),
  }

  return {
    fixedRows, scrollRows, headers, headGroups,
    dataSource, loading, error,
    glCount, paCount,
    saving, saveProgress, successMsg,
    updateAdjustment, updateCostGroup,
    handleSave, handleExport, loadData,
    grandTotals,
    selectedRowIndex, setSelectedRowIndex,
    costGroupFilter, setCostGroupFilter,
    uniqueCostGroups,
    filteredFixedRows: filteredData.fixed,
    filteredScrollRows: filteredData.scroll,
    HEAD_COLORS,
    HEAD_ORDER,
    getHeadColor,
  }
}