// Path: src/hooks/useGLLedger.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import type { GLRow, DashboardInfo } from '../types/glLedger'
import {
  saveToStorage, parseCSV, exportToCSV,
  getHead5, getReverseHead3Options, getEquityHead3Options,
  getHead4Options, isReverseFlow, headingHierarchy,
  getHead2FromHead3,
} from '../utils/glLedgerHelpers'
import { getFinancialYearFromPeriod, getFinancialYearDateRange } from '../utils/financialYearUtils'

const ROWS_PER_PAGE = 20

// Aggregated row with tracking of source plants
export interface AggregatedGLRow extends GLRow {
  _sourcePlants?: string[]
  _isMismatch?: boolean
  _mismatchDetails?: { plant: string; amount: string; amount1: string }[]
}

export const useGLLedger = () => {
  // ── Core State ───────────────────────────────────────────
  const [allData, setAllData] = useState<GLRow[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const [batchFields, setBatchFields] = useState<Partial<Pick<GLRow, 'head1' | 'head2' | 'head3' | 'head4' | 'head5'>>>({})
  const [editMode, setEditMode] = useState(false)
  const [infoMsg, setInfoMsg] = useState<{ text: string; type: 'success' | 'warning' | 'danger' }>({
    text: 'Row select karo is table se',
    type: 'warning',
  })

  // ── Live filter values ──
  const [filters, setFilters] = useState<DashboardInfo>({
    location: '',
    periodFrom: '',
    periodTo: '',
    financial: '',
  })

  // State to track plants list for consolidate mode
  const [plants, setPlants] = useState<{ name: string }[]>([])

  // Fetch plants list on mount
  useEffect(() => {
    const cin = localStorage.getItem('cin') || ''
    if (!cin) return
    fetch(`/api/get-plants-for-gl-ledger/${cin}/`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setPlants(data)
      })
      .catch(() => setPlants([]))
  }, [])

  // Aggregate data by GL Code, Head-2, Head-3
  const aggregateData = useCallback((dataByPlant: Map<string, GLRow[]>): GLRow[] => {
    // Map to store aggregated amounts by key
    const aggregationMap = new Map<string, {
      glCode: string
      glDescription: string
      head1: string
      head2: string
      head3: string
      head4: string
      head5: string
      amount: number
      amount1: number
      sourcePlants: Set<string>
      plantAmounts: Map<string, number>
      mismatchDetails: { plant: string; amount: string; amount1: string }[]
    }>()

    // Process each plant's data
    dataByPlant.forEach((rows, plantName) => {
      rows.forEach(row => {
        const key = `${row.glCode}||${row.head2}||${row.head3}`
        const existing = aggregationMap.get(key)

        if (existing) {
          // Add amounts
          existing.amount += parseFloat(row.amount) || 0
          existing.amount1 += parseFloat(row.amount1) || 0
          existing.sourcePlants.add(plantName)
          existing.plantAmounts.set(plantName, parseFloat(row.amount) || 0)
          existing.mismatchDetails.push({
            plant: plantName,
            amount: row.amount,
            amount1: row.amount1
          })
        } else {
          aggregationMap.set(key, {
            glCode: row.glCode,
            glDescription: row.glDescription,
            head1: row.head1,
            head2: row.head2,
            head3: row.head3,
            head4: row.head4,
            head5: row.head5,
            amount: parseFloat(row.amount) || 0,
            amount1: parseFloat(row.amount1) || 0,
            sourcePlants: new Set([plantName]),
            plantAmounts: new Map([[plantName, parseFloat(row.amount) || 0]]),
            mismatchDetails: [{
              plant: plantName,
              amount: row.amount,
              amount1: row.amount1
            }]
          })
        }
      })
    })

  // Convert to GLRow array
  const result: GLRow[] = []
  aggregationMap.forEach((data) => {
      const plantCount = data.sourcePlants.size
      const totalPlants = plants.length

      // Check if this entry exists in all plants (matched) or only some (mismatch)
      const isFullMatch = plantCount === totalPlants

      // Create the aggregated row
      const aggregatedRow: AggregatedGLRow = {
        glCode: data.glCode,
        glDescription: data.glDescription,
        head1: data.head1,
        head2: data.head2,
        head3: data.head3,
        head4: data.head4,
        head5: data.head5,
        amount: data.amount.toString(),
        amount1: data.amount1.toString(),
        _sourcePlants: Array.from(data.sourcePlants),
        _isMismatch: !isFullMatch,
        _mismatchDetails: data.mismatchDetails
      }

      result.push(aggregatedRow)
    })

    return result
  }, [plants.length])

  // Fetch data from API based on filters
  const fetchGlLedgerData = useCallback(async (f: DashboardInfo) => {
    if (!f.location || !f.periodFrom || !f.periodTo || !f.financial) {
      setAllData([])
      return
    }

    setLoading(true)
    try {
      // Calculate the financial year for display/logging
      const currentFY = getFinancialYearFromPeriod(f.periodTo)
      const currentFYRange = getFinancialYearDateRange(currentFY)

      // Check if consolidate mode
      if (f.location === 'Consolidate') {
        console.log(`[GLLedger] Consolidate mode - fetching from all ${plants.length} plants`)
        console.log(`[GLLedger] Financial Year: ${currentFY.label}, Date Range: ${currentFYRange.startDate} to ${currentFYRange.endDate}`)
        
        // Fetch data from all plants
        const dataByPlant = new Map<string, GLRow[]>()
        const plantNames = plants.map(p => p.name)

        // Fetch from all plants in parallel
        const fetchPromises = plantNames.map(async (plantName) => {
          try {
            // For consolidate mode, fetch data using 'Standalone' financial reporting
            // since that's what the actual data uses in the database
            // Pass the original selected period dates - backend will calculate FY from these
            const params = new URLSearchParams({
              location: plantName,
              financial_reporting: 'Standalone', // Always use Standalone for consolidate
              period_from: f.periodFrom,
              period_to: f.periodTo,
            })

            console.log(`[GLLedger] Fetching data for plant: ${plantName} with params:`, params.toString())

            const res = await fetch(`/api/get-gl-ledger-data?${params}`)
            console.log(`[GLLedger] Response status for ${plantName}:`, res.status)

            const result = await res.json()
            console.log(`[GLLedger] Raw result for ${plantName}:`, result)

            if (Array.isArray(result) && result.length > 0) {
              const rows: GLRow[] = result.map((item: Record<string, unknown>) => ({
                glCode: String(item.gl_code || item.glCode || ''),
                glDescription: String(item.gl_description || item.glDescription || ''),
                head1: String(item.head1 || ''),
                head2: String(item.head2 || ''),
                head3: String(item.head3 || ''),
                head4: String(item.head4 || ''),
                head5: String(item.head5 || ''),
                amount: String(item.amount?.toString() || ''),
                amount1: String(item.amount1?.toString() || item.amount?.toString() || ''),
              }))
              console.log(`[GLLedger] Processed ${rows.length} rows for ${plantName}`)
              dataByPlant.set(plantName, rows)
            } else {
              console.log(`[GLLedger] No data found for ${plantName} - result:`, result)
              dataByPlant.set(plantName, [])
            }
          } catch (err) {
            console.error(`[GLLedger] Error fetching data for plant ${plantName}:`, err)
            dataByPlant.set(plantName, [])
          }
        })

        await Promise.all(fetchPromises)

        console.log(`[GLLedger] All plants fetched. Data by plant:`, Object.fromEntries(dataByPlant))

        // Aggregate the data
        const aggregatedData = aggregateData(dataByPlant)

        console.log(`[GLLedger] Aggregated data:`, aggregatedData)

        if (aggregatedData.length > 0) {
          setAllData(aggregatedData)
          setSelectedRows([])
          const mismatchCount = aggregatedData.filter(r => (r as AggregatedGLRow)._isMismatch).length
          const matchedCount = aggregatedData.length - mismatchCount
          setInfoMsg({
            text: `${aggregatedData.length} rows loaded (${matchedCount} matched, ${mismatchCount} mismatched)`,
            type: mismatchCount > 0 ? 'warning' : 'success'
          })
        } else {
          setAllData([])
          setSelectedRows([])
          setInfoMsg({ text: 'No data found for selected period across all plants', type: 'warning' })
        }
      } else {
        // Normal single plant fetch
        // Pass the original selected period dates - backend will calculate FY from these
        const params = new URLSearchParams({
          location: f.location,
          financial_reporting: f.financial,
          period_from: f.periodFrom,
          period_to: f.periodTo,
        })

        console.log(`[GLLedger] Fetching data with params:`, params.toString())
        const res = await fetch(`/api/get-gl-ledger-data?${params}`)
        console.log(`[GLLedger] Response status:`, res.status)
        const result = await res.json()
        console.log(`[GLLedger] Raw result:`, result)

        if (Array.isArray(result)) {
          const rows: GLRow[] = result.map((item: Record<string, unknown>) => ({
            glCode: String(item.gl_code || item.glCode || ''),
            glDescription: String(item.gl_description || item.glDescription || ''),
            head1: String(item.head1 || ''),
            head2: String(item.head2 || ''),
            head3: String(item.head3 || ''),
            head4: String(item.head4 || ''),
            head5: String(item.head5 || ''),
            amount: String(item.amount?.toString() || ''),
            amount1: String(item.amount1?.toString() || item.amount?.toString() || ''),
          }))
          console.log(`[GLLedger] Processed ${rows.length} rows`)
          setAllData(rows)
          setSelectedRows([])
          setInfoMsg({ text: `${rows.length} rows loaded`, type: 'success' })
        } else {
          setAllData([])
          setSelectedRows([])
          setInfoMsg({ text: 'No data found for selected filters', type: 'warning' })
        }
      }
    } catch (err) {
      console.error('Error fetching GL ledger data:', err)
      setAllData([])
      setInfoMsg({ text: 'Error loading data', type: 'danger' })
    } finally {
      setLoading(false)
    }
  }, [plants, aggregateData])

  // Load data when filters change - real-time refresh on any filter change
  useEffect(() => {
    if (filters.location && filters.periodFrom && filters.periodTo && filters.financial) {
      fetchGlLedgerData(filters)
    } else {
      setAllData([])
    }
  }, [filters, fetchGlLedgerData])

  // Called by GLLedger page when FilterBar changes
  const updateFilters = useCallback((vals: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    setFilters({
      location: vals.location,
      periodFrom: vals.periodFrom,
      periodTo: vals.periodTo,
      financial: vals.financialReporting,
    })
  }, [])

  // dashboardInfo is now always live (same as filters)
  const dashboardInfo = filters

  const [head3Options, setHead3Options] = useState<{ head2?: string; head3: string }[]>([])
  const [head4Options, setHead4Options] = useState<string[]>([])

  // ── Pagination ───────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(allData.length / ROWS_PER_PAGE))
  const pageData = allData.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const grandTotal = allData.reduce((sum, r) => sum + parseFloat(r.amount || '0'), 0)
  const prevTotal = allData.reduce((sum, r) => sum + parseFloat(r.amount1 || '0'), 0)
  const isBalanced = Math.abs(grandTotal) < 0.5
  const isPrevBalanced = Math.abs(prevTotal) < 1

  // ── Row selection ────────────────────────────────────────
  const selectRow = useCallback((pageIndex: number, selectCheckbox = false) => {
    const globalIndex = (currentPage - 1) * ROWS_PER_PAGE + pageIndex
    setSelectedIndex(globalIndex)
    if (selectCheckbox) {
      setSelectedRows([globalIndex])
    }
    setInfoMsg({
      text: `✅ Selected Ledger: ${allData[globalIndex]?.glDescription || ''}`,
      type: 'success',
    })
  }, [currentPage, allData])

  const toggleRowSelection = useCallback((globalIndex: number) => {
    setSelectedRows(prev => {
      const already = prev.includes(globalIndex)
      if (already) return prev.filter(i => i !== globalIndex)
      return [...prev, globalIndex]
    })
  }, [])

  const togglePageSelection = useCallback(() => {
    const currentPageIndexes = Array.from({ length: Math.min(ROWS_PER_PAGE, allData.length - (currentPage - 1) * ROWS_PER_PAGE) }, (_, i) => (currentPage - 1) * ROWS_PER_PAGE + i)
    const allSelected = currentPageIndexes.every(index => selectedRows.includes(index))
    setSelectedRows(prev => {
      if (allSelected) {
        return prev.filter(index => !currentPageIndexes.includes(index))
      }
      const next = new Set(prev)
      currentPageIndexes.forEach(index => next.add(index))
      return Array.from(next)
    })
  }, [allData.length, currentPage, selectedRows])

  const isBatchPending = Boolean(batchFields.head1 || batchFields.head2 || batchFields.head3 || batchFields.head4)

  const applyBatchChanges = useCallback(() => {
    if (!selectedRows.length) {
      alert('Koi row select nahi kiya.')
      return
    }
    if (!isBatchPending) {
      alert('Koi batch change select nahi kiya.')
      return
    }

    const patch: Partial<GLRow> = { ...batchFields }
    if (batchFields.head1) {
      patch.head2 = batchFields.head2 || ''
      patch.head3 = batchFields.head3 || ''
      patch.head4 = batchFields.head4 || ''
      patch.head5 = getHead5(batchFields.head1)
    }
    if (batchFields.head2 && !batchFields.head1) {
      patch.head3 = batchFields.head3 || ''
      patch.head4 = ''
    }
    if (batchFields.head3 && !batchFields.head4) {
      patch.head4 = ''
    }

    setAllData(prev => prev.map((row, index) => selectedRows.includes(index) ? { ...row, ...patch } : row))
    setBatchFields({})
    setInfoMsg({ text: `Batch apply hua ${selectedRows.length} rows par`, type: 'success' })
  }, [batchFields, selectedRows])

  // ── Head1 set ────────────────────────────────────────────
  const setHead1 = useCallback((value: string) => {
    // If multiple rows are checked, apply immediately to those rows
    if (selectedRows.length) {
      const patch = { head1: value, head2: '', head3: '', head4: '', head5: getHead5(value) }
      setAllData(prev => prev.map((row, idx) => selectedRows.includes(idx) ? { ...row, ...patch } : row))
      setBatchFields({})
      setInfoMsg({ text: `Head1 applied to ${selectedRows.length} selected rows: ${value}`, type: 'success' })
      return
    }
    if (selectedIndex === null) return

    setAllData(prev => {
      const updated = [...prev]
      updated[selectedIndex] = {
        ...updated[selectedIndex],
        head1: value,
        head2: '', head3: '', head4: '',
        head5: getHead5(value),
      }
      return updated
    })

    // Populate head3 options
    if (value === 'Equity') {
      setHead3Options(getEquityHead3Options().map(o => ({ head2: o.head2, head3: o.head3 })))
    } else if (isReverseFlow(value)) {
      setHead3Options(getReverseHead3Options(value).map(o => ({ head2: o.head2, head3: o.head3 })))
    } else {
      setHead3Options([])
    }
    setHead4Options([])
  }, [selectedIndex, selectedRows])
  

  // ── Head2 set (normal flow) ──────────────────────────────
  const setHead2Value = useCallback((head2: string) => {
    // If multiple rows are checked, apply immediately to those rows
    if (selectedRows.length) {
      const patch: Partial<GLRow> = { head2, head3: '', head4: '' }
      setAllData(prev => prev.map((row, idx) => selectedRows.includes(idx) ? { ...row, ...patch } : row))
      setBatchFields({})
      setInfoMsg({ text: `Head2 applied to ${selectedRows.length} selected rows: ${head2}`, type: 'success' })
      return
    }
    if (selectedIndex === null) return
    const head1 = allData[selectedIndex]?.head1

    setAllData(prev => {
      const updated = [...prev]
      updated[selectedIndex] = { ...updated[selectedIndex], head2 }
      return updated
    })

    if (head1 && !isReverseFlow(head1)) {
      const head3Keys = Object.keys(headingHierarchy[head1]?.[head2] || {})
      setHead3Options(head3Keys.map(h3 => ({ head3: h3 })))
    }
  }, [selectedIndex, allData, selectedRows])

  // ── Head3 set ────────────────────────────────────────────
  const setHead3Value = useCallback((head2: string, head3: string) => {
    // If multiple rows are checked, apply immediately to those rows
    if (selectedRows.length) {
      setAllData(prev => prev.map((row, idx) => {
        if (!selectedRows.includes(idx)) return row
        const head1 = row.head1
        const resolvedHead2 = head2 || (head1 ? getHead2FromHead3(head1, head3) : '') || row.head2 || ''
        return { ...row, head2: resolvedHead2, head3, head4: '' }
      }))
      setBatchFields({})
      setInfoMsg({ text: `Head3 applied to ${selectedRows.length} selected rows: ${head3}`, type: 'success' })
      return
    }
    if (selectedIndex === null) return
    const row = allData[selectedIndex]
    if (!row) return
    const head1 = row.head1
    const resolvedHead2 = head2 || (head1 ? getHead2FromHead3(head1, head3) : '') || row.head2 || ''

    setAllData(prev => {
      const updated = [...prev]
      updated[selectedIndex] = { ...updated[selectedIndex], head2: resolvedHead2, head3, head4: '' }
      return updated
    })

    if (head1) {
      setHead4Options(getHead4Options(head1, resolvedHead2, head3))
    }
  }, [selectedIndex, allData, selectedRows])

  // ── Head4 set ────────────────────────────────────────────
  const setHead4Value = useCallback((value: string) => {
    // If multiple rows are checked, apply immediately to those rows
    if (selectedRows.length) {
      const patch: Partial<GLRow> = { head4: value }
      setAllData(prev => prev.map((row, idx) => selectedRows.includes(idx) ? { ...row, ...patch } : row))
      setBatchFields({})
      setInfoMsg({ text: `Head4 applied to ${selectedRows.length} selected rows: ${value}`, type: 'success' })
      return
    }
    if (selectedIndex === null) return
    setAllData(prev => {
      const updated = [...prev]
      updated[selectedIndex] = { ...updated[selectedIndex], head4: value }
      return updated
    })
  }, [selectedIndex, selectedRows])

  // ── Edit ─────────────────────────────────────────────────
  const startEdit = useCallback(() => {
    if (selectedIndex === null) { alert('Pehle row select karo'); return }
    setEditMode(true)
  }, [selectedIndex])

  // ── Save ─────────────────────────────────────────────────
  const saveTable = useCallback(() => {
    if (!confirm('Are you sure you want to save changes?')) return
    setEditMode(false)
    saveToStorage(allData)

    const items = allData.map(r => ({
      gl_code: r.glCode, gl_description: r.glDescription,
      head1: r.head1, head2: r.head2, head3: r.head3,
      head4: r.head4, head5: r.head5, amount: r.amount,
      amount1: r.amount1,
    }))

    // Read latest values directly from localStorage at save time
    const loc = localStorage.getItem('selectedLocation') || ''
    const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
    const pTo = localStorage.getItem('selectedPeriodTo') || ''
    const finRep = localStorage.getItem('selectedFinancialReporting') || ''

    const payload = {
      items,
      location: loc,
      period_from: pFrom || null,
      period_to: pTo || null,
      financial_reporting: finRep,
    }

    const csrf = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
    fetch('/api/save-ledger-mapping/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf },
      body: JSON.stringify(payload),
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(data.error || `HTTP ${response.status}`)
        }
        return data
      })
      .then((d) => {
        const message = d.message || d.error || 'Save completed'
        alert('✅ Data saved - ' + message)
      })
      .catch((err) => alert('❌ Save failed: ' + (err.message || String(err))))
  }, [allData])

  // ── Delete selected ──────────────────────────────────────
  const deleteSelected = useCallback(() => {
    if (selectedIndex === null) { alert('Pehle row select karo'); return }
    if (!confirm('Are you sure you want to delete this record?')) return
    setAllData(prev => {
      const updated = prev.filter((_, i) => i !== selectedIndex)
      saveToStorage(updated)
      return updated
    })
    setSelectedIndex(null)
    setInfoMsg({ text: 'Row select karo is table se', type: 'warning' })
  }, [selectedIndex])

  // ── Delete all ───────────────────────────────────────────
  const deleteAll = useCallback(() => {
    if (!confirm('Are you sure you want to delete ALL records?')) return
    setAllData([])
    setSelectedIndex(null)
    setSelectedRows([])
    try { localStorage.removeItem('heading_table_data') } catch { /* ignore */ }
  }, [])

  // ── Update cell (edit mode) ──────────────────────────────
  const updateCell = useCallback((globalIndex: number, field: keyof GLRow, value: string) => {
    setAllData(prev => {
      const updated = [...prev]
      updated[globalIndex] = { ...updated[globalIndex], [field]: value }
      return updated
    })
  }, [])

  // ── CSV Import ───────────────────────────────────────────
  const importCSV = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const { data, error } = parseCSV(reader.result as string)
      if (error) { alert(error); return }
      setAllData(data)
      setSelectedRows([])
      saveToStorage(data)
      setCurrentPage(1)
      setSelectedIndex(null)
      alert('✅ CSV Imported Successfully')
    }
    reader.readAsText(file)
  }, [])

  // ── Export CSV ───────────────────────────────────────────
  const handleExport = useCallback(() => exportToCSV(allData), [allData])

  return {
    allData, pageData, currentPage, totalPages,
    selectedIndex, selectedRows, editMode, infoMsg, dashboardInfo,
    grandTotal, prevTotal, isBalanced, isPrevBalanced,
    head3Options, head4Options, ROWS_PER_PAGE,
    loading,
    setCurrentPage, selectRow, toggleRowSelection, togglePageSelection,
    setHead1, setHead2Value, setHead3Value, setHead4Value,
    startEdit, saveTable, deleteSelected, deleteAll,
    applyBatchChanges, isBatchPending,
    updateCell, importCSV, handleExport,
    updateFilters,
  }
}