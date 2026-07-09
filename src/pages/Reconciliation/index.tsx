import React, { useState, useEffect, useCallback } from 'react'
import { FilterGate } from '../../components/FilterGate'
import type { FilterValues } from '../../components/FilterSelector'
import { fetchCostSummary, saveCostSummary } from '../../services/costSummary'
import { getCostB2 } from '../../services/reports'
import { getAbsorptionItemCodes } from '../../services/absorption'

export interface RowData {
  particulars: string
  currentYear: number
  previousYear: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

const getFinancialYear = (pTo: string) => {
  if (!pTo) return ''
  const to = new Date(pTo)
  const year = to.getFullYear()
  return `${year}-${String(year + 1).slice(-2)}`
}

const Reconciliation: React.FC = () => {
  const [rows, setRows] = useState<RowData[]>([
    { particulars: 'Profit or Loss as per Cost Accounting Records', currentYear: 0, previousYear: 0 },
    { particulars: 'For the audited product(s)/service(s)', currentYear: 0, previousYear: 0 },
    { particulars: 'For the un-audited product(s)/service(s)', currentYear: 0, previousYear: 0 },
    { particulars: 'Add: Incomes not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
    { particulars: 'Non Cost Income', currentYear: 0, previousYear: 0 },
    { particulars: 'Less: Expenses not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
    { particulars: 'Non Cost Expenses', currentYear: 0, previousYear: 0 },
    { particulars: 'Difference in Valuation of stock between financial and cost accounts', currentYear: 0, previousYear: 0 },
    { particulars: 'Other adjustments, if any', currentYear: 0, previousYear: 0 },
    { particulars: 'Profit or Loss as per Accounts', currentYear: 0, previousYear: 0 },
  ])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [remarks, setRemarks] = useState('')
  const [currentYearLabel, setCurrentYearLabel] = useState('Current Year')
  const [previousYearLabel, setPreviousYearLabel] = useState('Previous Year')
  const [filters, setFilters] = useState<FilterValues | null>(null)
  
  // Cache for Cost B2 margin data
  const marginCacheRef = React.useRef<Record<string, number>>({})
  const fetchingRef = React.useRef<Set<string>>(new Set())

  const getP = (key: string, fallback = '') => {
    try { return localStorage.getItem(key) || fallback } catch { return fallback }
  }

  const getPrevYearDates = (from: string, to: string) => {
    const f = new Date(from)
    const t = new Date(to)
    f.setFullYear(f.getFullYear() - 1)
    t.setFullYear(t.getFullYear() - 1)
    return { from: f.toISOString().split('T')[0], to: t.toISOString().split('T')[0] }
  }

  const fetchSummaryData = useCallback(async (loc: string, pFrom: string, pTo: string, fin: string, cin: string) => {
    const params = new URLSearchParams({
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
    })

    const res = await fetch(`/users/get-cost-summary/${cin}/?${params}`)
    if (!res.ok) throw new Error('Failed to fetch cost summary')
    const json = await res.json()
    const rows: any[] = Array.isArray(json?.data) ? json.data : []
    return rows
  }, [])

  const computeNonCostIncome = (data: any[]) => data.reduce((sum, r) => {
    const group = String(r.costGroup || r.cost_group || '').trim()
    if (group.toLowerCase() !== 'non cost income') return sum
    return sum + (parseFloat(String(r.primaryAmount ?? r.primary_amount ?? 0)) || 0) + (parseFloat(String(r.secondaryAmount ?? r.secondary_amount ?? 0)) || 0) + (parseFloat(String(r.otherAmount ?? r.other_amount ?? 0)) || 0)
  }, 0)

  const fetchCostB2Margin = useCallback(async (loc: string, pFrom: string, pTo: string, fin: string) => {
    const cacheKey = `${loc}|${pFrom}|${pTo}|${fin}`
    
    // Return cached value if available
    if (marginCacheRef.current[cacheKey] !== undefined) {
      console.log(`📦 Using cached margin for ${cacheKey}: ${marginCacheRef.current[cacheKey]}`)
      return marginCacheRef.current[cacheKey]
    }

    // Skip if already fetching this period
    if (fetchingRef.current.has(cacheKey)) {
      console.log(`⏳ Already fetching margin for ${cacheKey}, waiting...`)
      // Wait for fetch to complete by checking cache every 100ms
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (marginCacheRef.current[cacheKey] !== undefined) {
            clearInterval(checkInterval)
            resolve(marginCacheRef.current[cacheKey])
          }
        }, 100)
      })
    }

    fetchingRef.current.add(cacheKey)
    
    try {
      const itemCodes = await getAbsorptionItemCodes()
      if (!itemCodes || itemCodes.length === 0) {
        marginCacheRef.current[cacheKey] = 0
        return 0
      }

      // Fetch with concurrency limit (max 3 requests at a time)
      const batchSize = 3
      let totalMargin = 0

      for (let i = 0; i < itemCodes.length; i += batchSize) {
        const batch = itemCodes.slice(i, i + batchSize)
        const results = await Promise.all(
          batch.map(itemCode =>
            getCostB2({
              location: loc,
              period_from: pFrom,
              period_to: pTo,
              financial_reporting: fin,
              item_code: itemCode,
            }).catch(err => {
              console.error(`Error fetching Cost B2 for ${itemCode}:`, err)
              return null
            })
          )
        )

        results.forEach((result, idx) => {
          const itemCode = batch[idx]
          let margin = 0
          
          // Try multiple possible response structures
          if (result?.data?.cost_statement?.margin) {
            margin = parseFloat(String(result.data.cost_statement.margin).replace(/,/g, '')) || 0
          } else if (result?.cost_statement?.margin) {
            margin = parseFloat(String(result.cost_statement.margin).replace(/,/g, '')) || 0
          } else if (result?.margin) {
            margin = parseFloat(String(result.margin).replace(/,/g, '')) || 0
          }
          
          if (margin !== 0) {
            console.log(`✓ ${itemCode}: margin = ${margin}`)
            totalMargin += margin
          }
        })
      }

      marginCacheRef.current[cacheKey] = totalMargin
      console.log(`📊 Total margin from Cost B2 for ${cacheKey}: ${totalMargin}`)
      return totalMargin
    } catch (e) {
      console.error('Error fetching Cost B2 margin:', e)
      marginCacheRef.current[cacheKey] = 0
      return 0
    } finally {
      fetchingRef.current.delete(cacheKey)
    }
  }, [])

  useEffect(() => {
    const loc = getP('selectedLocation')
    const pFrom = getP('selectedPeriodFrom')
    const pTo = getP('selectedPeriodTo')
    const fin = getP('selectedFinancialReporting')
    const cin = getP('cin')

    if (!loc || !pFrom || !pTo || !fin || !cin) return

    const prevDates = getPrevYearDates(pFrom, pTo)

    setCurrentYearLabel(`Current Year ${getFinancialYear(pTo)}`)
    setPreviousYearLabel(`Previous Year ${getFinancialYear(prevDates.to)}`)

    const load = async () => {
      setLoading(true)
      try {
        const [currRows, prevRows, currMargin, prevMargin] = await Promise.all([
          fetchSummaryData(loc, pFrom, pTo, fin, cin),
          fetchSummaryData(loc, prevDates.from, prevDates.to, fin, cin),
          fetchCostB2Margin(loc, pFrom, pTo, fin),
          fetchCostB2Margin(loc, prevDates.from, prevDates.to, fin),
        ])

        const computeTotal = (data: any[]) => data.reduce((sum, r) => {
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const computeNonCostExpense = (data: any[]) => data.reduce((sum, r) => {
          const group = String(r.cost_group || r.costGroup || '').trim()
          if (group.toLowerCase() !== 'non cost expense') return sum
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const currTotal = computeTotal(currRows)
        const prevTotal = computeTotal(prevRows)
        const currNonCostIncome = computeNonCostIncome(currRows)
        const prevNonCostIncome = computeNonCostIncome(prevRows)
        const currNonCostExp = computeNonCostExpense(currRows)
        const prevNonCostExp = computeNonCostExpense(prevRows)

        const initialRows: RowData[] = [
          { particulars: 'Profit or Loss as per Cost Accounting Records', currentYear: 0, previousYear: 0 },
          { particulars: 'For the audited product(s)/service(s)', currentYear: currMargin, previousYear: prevMargin },
          { particulars: 'For the un-audited product(s)/service(s)', currentYear: 0, previousYear: 0 },
          { particulars: 'Add: Incomes not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Income', currentYear: currNonCostIncome, previousYear: prevNonCostIncome },
          { particulars: 'Less: Expenses not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Expenses', currentYear: currNonCostExp, previousYear: prevNonCostExp },
          { particulars: 'Difference in Valuation of stock between financial and cost accounts', currentYear: 0, previousYear: 0 },
          { particulars: 'Other adjustments, if any', currentYear: 0, previousYear: 0 },
          { particulars: 'Profit or Loss as per Accounts', currentYear: 0, previousYear: 0 },
        ]

        initialRows[9].currentYear =
          initialRows[0].currentYear + initialRows[1].currentYear + initialRows[2].currentYear + initialRows[3].currentYear + initialRows[4].currentYear + initialRows[7].currentYear + initialRows[8].currentYear
          - (initialRows[5].currentYear + initialRows[6].currentYear)

        initialRows[9].previousYear =
          initialRows[0].previousYear + initialRows[1].previousYear + initialRows[2].previousYear + initialRows[3].previousYear + initialRows[4].previousYear + initialRows[7].previousYear + initialRows[8].previousYear
          - (initialRows[5].previousYear + initialRows[6].previousYear)

        setRows(initialRows)
      } catch (e) {
        console.error('Reconciliation load error:', e)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [fetchSummaryData, fetchCostB2Margin])

  const handleFilterChange = useCallback((newFilters: FilterValues) => {
    setFilters(newFilters)
    
    const pTo = newFilters.periodTo
    if (!pTo) return

    const prevDates = getPrevYearDates(newFilters.periodFrom, pTo)
    setCurrentYearLabel(`Current Year ${getFinancialYear(pTo)}`)
    setPreviousYearLabel(`Previous Year ${getFinancialYear(prevDates.to)}`)
  }, [])

  useEffect(() => {
    if (!filters) return

    const { location: loc, periodFrom: pFrom, periodTo: pTo, financialReporting: fin } = filters
    const cin = getP('cin')

    if (!loc || !pFrom || !pTo || !fin || !cin) return

    const prevDates = getPrevYearDates(pFrom, pTo)

    setCurrentYearLabel(`Current Year ${getFinancialYear(pTo)}`)
    setPreviousYearLabel(`Previous Year ${getFinancialYear(prevDates.to)}`)

    const load = async () => {
      setLoading(true)
      try {
        const [currRows, prevRows, currMargin, prevMargin] = await Promise.all([
          fetchSummaryData(loc, pFrom, pTo, fin, cin),
          fetchSummaryData(loc, prevDates.from, prevDates.to, fin, cin),
          fetchCostB2Margin(loc, pFrom, pTo, fin),
          fetchCostB2Margin(loc, prevDates.from, prevDates.to, fin),
        ])

        const computeTotal = (data: any[]) => data.reduce((sum, r) => {
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const computeNonCostExpense = (data: any[]) => data.reduce((sum, r) => {
          const group = String(r.cost_group || r.costGroup || '').trim()
          if (group.toLowerCase() !== 'non cost expense') return sum
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const currTotal = computeTotal(currRows)
        const prevTotal = computeTotal(prevRows)
        const currNonCostIncome = computeNonCostIncome(currRows)
        const prevNonCostIncome = computeNonCostIncome(prevRows)
        const currNonCostExp = computeNonCostExpense(currRows)
        const prevNonCostExp = computeNonCostExpense(prevRows)

        const initialRows: RowData[] = [
          { particulars: 'Profit or Loss as per Cost Accounting Records', currentYear: 0, previousYear: 0 },
          { particulars: 'For the audited product(s)/service(s)', currentYear: currMargin, previousYear: prevMargin },
          { particulars: 'For the un-audited product(s)/service(s)', currentYear: 0, previousYear: 0 },
          { particulars: 'Add: Incomes not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Income', currentYear: currNonCostIncome, previousYear: prevNonCostIncome },
          { particulars: 'Less: Expenses not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Expenses', currentYear: currNonCostExp, previousYear: prevNonCostExp },
          { particulars: 'Difference in Valuation of stock between financial and cost accounts', currentYear: 0, previousYear: 0 },
          { particulars: 'Other adjustments, if any', currentYear: 0, previousYear: 0 },
          { particulars: 'Profit or Loss as per Accounts', currentYear: 0, previousYear: 0 },
        ]

        initialRows[9].currentYear =
          initialRows[0].currentYear + initialRows[1].currentYear + initialRows[2].currentYear + initialRows[3].currentYear + initialRows[4].currentYear + initialRows[7].currentYear + initialRows[8].currentYear
          - (initialRows[5].currentYear + initialRows[6].currentYear)

        initialRows[9].previousYear =
          initialRows[0].previousYear + initialRows[1].previousYear + initialRows[2].previousYear + initialRows[3].previousYear + initialRows[4].previousYear + initialRows[7].previousYear + initialRows[8].previousYear
          - (initialRows[5].previousYear + initialRows[6].previousYear)

        setRows(initialRows)
      } catch (e) {
        console.error('Reconciliation load error:', e)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [filters, fetchSummaryData, fetchCostB2Margin])

  const updateRow = (index: number, field: 'currentYear' | 'previousYear', value: number) => {
    setRows(prev => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }

      if (index === 9) return next

      const r0 = next[0]
      const r1 = next[1]
      const r2 = next[2]
      const r3 = next[3]
      const r4 = next[4]
      const r5 = next[5]
      const r6 = next[6]
      const r7 = next[7]
      const r8 = next[8]

      next[9].currentYear = (r0.currentYear || 0) + (r1.currentYear || 0) + (r2.currentYear || 0) + (r3.currentYear || 0) + (r4.currentYear || 0) + (r7.currentYear || 0) + (r8.currentYear || 0) - ((r5.currentYear || 0) + (r6.currentYear || 0))
      next[9].previousYear = (r0.previousYear || 0) + (r1.previousYear || 0) + (r2.previousYear || 0) + (r3.previousYear || 0) + (r4.previousYear || 0) + (r7.previousYear || 0) + (r8.previousYear || 0) - ((r5.previousYear || 0) + (r6.previousYear || 0))

      return next
    })
  }

  const handleSave = async () => {
    const cin = getP('cin')
    const loc = getP('selectedLocation')
    const pFrom = getP('selectedPeriodFrom')
    const pTo = getP('selectedPeriodTo')
    const fin = getP('selectedFinancialReporting')

    if (!cin || !loc || !pFrom || !pTo || !fin) return

    setSaving(true)
    try {
      const payload = rows.map((r, i) => ({
        sr_no: i + 1,
        particulars: r.particulars,
        current_year: r.currentYear,
        previous_year: r.previousYear,
        remarks,
      }))
      await saveCostSummary({ cin, location: loc, period_from: pFrom, period_to: pTo, financial_reporting: fin, rows: payload })
    } catch (e) {
      console.error('Save reconciliation error:', e)
    } finally {
      setSaving(false)
    }
  }

  const handleRefresh = () => {
    const loc = getP('selectedLocation')
    const pFrom = getP('selectedPeriodFrom')
    const pTo = getP('selectedPeriodTo')
    const fin = getP('selectedFinancialReporting')
    const cin = getP('cin')

    if (!loc || !pFrom || !pTo || !fin || !cin) return

    const prevDates = getPrevYearDates(pFrom, pTo)
    setCurrentYearLabel(`Current Year ${getFinancialYear(pTo)}`)
    setPreviousYearLabel(`Previous Year ${getFinancialYear(prevDates.to)}`)

    setLoading(true)
    Promise.all([
      fetchSummaryData(loc, pFrom, pTo, fin, cin),
      fetchSummaryData(loc, prevDates.from, prevDates.to, fin, cin),
      fetchCostB2Margin(loc, pFrom, pTo, fin),
      fetchCostB2Margin(loc, prevDates.from, prevDates.to, fin),
    ])
      .then(([currRows, prevRows, currMargin, prevMargin]) => {
        const computeTotal = (data: any[]) => data.reduce((sum, r) => {
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const computeNonCostExp = (data: any[]) => data.reduce((sum, r) => {
          const group = String(r.cost_group || r.costGroup || '').trim()
          if (group.toLowerCase() !== 'non cost expense') return sum
          return sum + (parseFloat(String(r.primary_amount ?? r.primaryAmount ?? 0)) || 0) + (parseFloat(String(r.secondary_amount ?? r.secondaryAmount ?? 0)) || 0) + (parseFloat(String(r.other_amount ?? r.other_amount ?? r.otherAmount ?? 0)) || 0)
        }, 0)

        const currNonCostIncome = computeNonCostIncome(currRows)
        const prevNonCostIncome = computeNonCostIncome(prevRows)
        const currNonCostExp = computeNonCostExp(currRows)
        const prevNonCostExp = computeNonCostExp(prevRows)

        const initialRows: RowData[] = [
          { particulars: 'Profit or Loss as per Cost Accounting Records', currentYear: 0, previousYear: 0 },
          { particulars: 'For the audited product(s)/service(s)', currentYear: currMargin, previousYear: prevMargin },
          { particulars: 'For the un-audited product(s)/service(s)', currentYear: 0, previousYear: 0 },
          { particulars: 'Add: Incomes not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Income', currentYear: currNonCostIncome, previousYear: prevNonCostIncome },
          { particulars: 'Less: Expenses not considered in cost accounts (specify details)', currentYear: 0, previousYear: 0 },
          { particulars: 'Non Cost Expenses', currentYear: currNonCostExp, previousYear: prevNonCostExp },
          { particulars: 'Difference in Valuation of stock between financial and cost accounts', currentYear: 0, previousYear: 0 },
          { particulars: 'Other adjustments, if any', currentYear: 0, previousYear: 0 },
          { particulars: 'Profit or Loss as per Accounts', currentYear: 0, previousYear: 0 },
        ]

        initialRows[9].currentYear =

          initialRows[0].currentYear + initialRows[1].currentYear + initialRows[2].currentYear + initialRows[3].currentYear + initialRows[4].currentYear + initialRows[7].currentYear + initialRows[8].currentYear
          - (initialRows[5].currentYear + initialRows[6].currentYear)

        initialRows[9].previousYear =
          initialRows[0].previousYear + initialRows[1].previousYear + initialRows[2].previousYear + initialRows[3].previousYear + initialRows[4].previousYear + initialRows[7].previousYear + initialRows[8].previousYear
          - (initialRows[5].previousYear + initialRows[6].previousYear)

        setRows(initialRows)
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={false}>
        <div className="max-w-7xl mx-auto mt-2">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Reconciliation</h1>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-end mb-4 gap-2">
              <button onClick={handleRefresh} className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300" disabled={loading}>
                Refresh
              </button>
              <button onClick={handleSave} className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50" disabled={saving || loading}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>

            {loading && <div className="text-sm text-gray-500 py-6 text-center">Loading data...</div>}

            {!loading && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-3 py-2 text-left text-blue-700 font-semibold w-16">S.No.</th>
                      <th className="border border-gray-200 px-3 py-2 text-left text-blue-700 font-semibold w-[480px]">Particulars</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold w-56">
                        {currentYearLabel.split('\n').map((line, i, arr) => (
                          <React.Fragment key={i}>
                            {line}
                            {i < arr.length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold w-56">
                        {previousYearLabel.split('\n').map((line, i, arr) => (
                          <React.Fragment key={i}>
                            {line}
                            {i < arr.length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, idx) => {
                      const isTotal = idx === 9
                      const isIndent = idx === 1 || idx === 2 || idx === 4 || idx === 6
                      return (
                        <tr key={idx} className={`
                          ${isTotal ? 'bg-blue-600 text-white font-bold' : idx === 0 ? 'bg-blue-50 font-semibold' : ''}
                        `}>
                          <td className={`border border-gray-200 px-3 py-2 text-center ${isTotal ? 'border-blue-700 text-white' : ''}`}>
                            {isTotal ? '' : idx + 1}
                          </td>
                          <td className={`border border-gray-200 px-3 py-2 ${isIndent ? 'pl-10 text-gray-600' : isTotal ? 'border-blue-700 text-white' : ''}`}>
                            {r.particulars}
                          </td>
                          <td className={`border border-gray-200 px-3 py-2 text-right ${isTotal ? 'border-blue-700 text-yellow-300 text-lg' : ''}`}>
                            {isTotal ? fmt(r.currentYear) : (
                              <input
                                type="number"
                                step="0.01"
                                value={r.currentYear || ''}
                                onChange={e => updateRow(idx, 'currentYear', parseFloat(e.target.value) || 0)}
                                className="w-full text-right bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-inherit"
                              />
                            )}
                          </td>
                          <td className={`border border-gray-200 px-3 py-2 text-right ${isTotal ? 'border-blue-700 text-yellow-300 text-lg' : ''}`}>
                            {isTotal ? fmt(r.previousYear) : (
                              <input
                                type="number"
                                step="0.01"
                                value={r.previousYear || ''}
                                onChange={e => updateRow(idx, 'previousYear', parseFloat(e.target.value) || 0)}
                                className="w-full text-right bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-inherit"
                              />
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && (
              <div className="mt-6">
                <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
                <textarea
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  className="w-full h-20 px-3 py-2 text-sm border border-gray-300 rounded-md resize-vertical focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Remarks..."
                />
              </div>
            )}
          </div>
        </div>
      </FilterGate>
    </div>
  )
}

export default Reconciliation
