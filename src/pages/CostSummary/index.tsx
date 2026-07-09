import React from 'react'
import { FilterGate } from '../../components/FilterGate'
import { COST_GROUP_HIERARCHY } from '../../data/hierarchies'
import { fetchCostGroups } from '../../services/costGroup'
import { fetchSecondaryDistribution } from '../../services/secondaryAllocation'
import { fetchCostGroupWithCostCenters } from '../../services/costGroupWithCostCenter'
import { saveCostSummary } from '../../services/costSummary'


interface PrimaryDistributionRow {
  gl_code: string
  amount: string | number
  cost_group_gl?: string
  cost_group?: string
  cc_head?: string
  cc_amount?: string | number
}

interface CostSegmentRow {
  costGroup: string
  primaryAmount: number
  secondaryAmount: number
  otherAmount: number
  totalAmount: number
}

interface SubCostSegmentRow {
  subCostGroup: string
  primaryAmount: number
  secondaryAmount: number
  otherAmount: number
  totalAmount: number
}

interface CostGroupMapRow {
  gl_code?: string
  sub_cost_group?: string
}

interface CostGroupCCMapRow {
  cost_center_code?: string
  sub_cost_group?: string
}

interface SecondaryDistributionRow {
  parent_code?: string
  cost_group?: string
  parent_amount?: string | number
  child_cc_head?: string
  distribution_amount?: string | number
  child_cc_code?: string
  running_total?: string | number
}

const CostSummary: React.FC = () => {
  const [rows, setRows] = React.useState<CostSegmentRow[]>([])
  const [subRows, setSubRows] = React.useState<SubCostSegmentRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [showUtilitiesBreakdown, setShowUtilitiesBreakdown] = React.useState(false)
  const [selectedCostGroup, setSelectedCostGroup] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)


  const loadData = React.useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const cin = localStorage.getItem('cin') || ''
      if (!cin) throw new Error('CIN not found')

      const loc = localStorage.getItem('selectedLocation') || ''
      const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
      const pTo = localStorage.getItem('selectedPeriodTo') || ''
      const fin = localStorage.getItem('selectedFinancialReporting') || ''

      const params = new URLSearchParams({
        location: loc,
        period_from: pFrom,
        period_to: pTo,
        financial_reporting: fin,
      })

      const [primaryRes, costGroupRes, secondaryDistData, costGroupCcRes] = await Promise.all([
        fetch(`/users/get-primary-distribution/${cin}/?${params}`),
        fetchCostGroups(),
        fetchSecondaryDistribution(),
        fetchCostGroupWithCostCenters(),
      ])
      if (!primaryRes.ok) throw new Error('Failed to fetch primary distribution')

      const primaryJson = await primaryRes.json()
      const primaryData: PrimaryDistributionRow[] = Array.isArray(primaryJson?.data) ? primaryJson.data : []

      const costGroupRows: CostGroupMapRow[] = Array.isArray(costGroupRes)
        ? costGroupRes
        : Array.isArray(costGroupRes?.rows)
          ? costGroupRes.rows
          : []

      const subCostGroupByGl = costGroupRows.reduce((acc: Record<string, string>, row: CostGroupMapRow) => {
        const gl = String(row?.gl_code || '').trim().toUpperCase()
        const sub = String(row?.sub_cost_group || '').trim()
        if (gl && sub && !acc[gl]) acc[gl] = sub
        return acc
      }, {})
      const costGroupCcRows: CostGroupCCMapRow[] = Array.isArray(costGroupCcRes?.rows) ? costGroupCcRes.rows : []
      const subCostGroupByCC = costGroupCcRows.reduce((acc: Record<string, string>, row: CostGroupCCMapRow) => {
        const cc = String(row?.cost_center_code || '').trim().toUpperCase()
        const sub = String(row?.sub_cost_group || '').trim()
        if (cc && sub && !acc[cc]) acc[cc] = sub
        return acc
      }, {})

      // Aggregate ONLY Production cc_amounts per Cost Group
      const uniqueByGlAndCG = new Map<string, { gl: string; cg: string; amount: number }>()
      primaryData.forEach((r) => {
        const gl = String(r.gl_code || '').trim().toUpperCase()
        const cg = String(r.cost_group_gl || r.cost_group || '').trim()
        const ccHead = String(r.cc_head || r.cost_group || '').trim().toUpperCase()

        if (!gl || !cg) return

        // Only consider Production Cost Centers
        if (ccHead !== 'PRODUCTION' && ccHead !== 'PRODUCT') return

        const ccAmount = Number(r.cc_amount) || 0

        const key = `${gl}__${cg}`
        if (!uniqueByGlAndCG.has(key)) {
          uniqueByGlAndCG.set(key, { gl, cg, amount: 0 })
        }
        const existing = uniqueByGlAndCG.get(key)!
        existing.amount += ccAmount
      })

      // Secondary Cost Segment: sum distribution_amount to Production per cost group
      const uniqueSecondaryParent = new Map<string, { costGroup: string; amount: number }>()
        ; (secondaryDistData as SecondaryDistributionRow[]).forEach((r) => {
          const parentCode = String(r?.parent_code || '').trim().toUpperCase()
          const costGroup = String(r?.cost_group || '').trim() || '-'
          const childHead = String(r?.child_cc_head || '').trim().toUpperCase()

          if (!parentCode || costGroup === '-') return

          // Only consider Production Cost Centers for the child head
          if (childHead !== 'PRODUCTION' && childHead !== 'PRODUCT') return

          const distAmount = Number(r?.distribution_amount) || 0

          const key = `${parentCode}__${costGroup}`
          if (!uniqueSecondaryParent.has(key)) {
            uniqueSecondaryParent.set(key, { costGroup, amount: 0 })
          }
          const existing = uniqueSecondaryParent.get(key)!
          existing.amount += distAmount
        })

      // Secondary Cost Segment: sum distribution_amount to Other per cost group
      const uniqueSecondaryOther = new Map<string, { costGroup: string; amount: number }>()
        ; (secondaryDistData as SecondaryDistributionRow[]).forEach((r) => {
          const parentCode = String(r?.parent_code || '').trim().toUpperCase()
          const costGroup = String(r?.cost_group || '').trim() || '-'
          const childHead = String(r?.child_cc_head || '').trim().toUpperCase()

          if (!parentCode || costGroup === '-') return

          // Only consider Other Cost Centers for the child head
          if (childHead !== 'OTHER') return

          const distAmount = Number(r?.distribution_amount) || 0

          const key = `${parentCode}__${costGroup}`
          if (!uniqueSecondaryOther.has(key)) {
            uniqueSecondaryOther.set(key, { costGroup, amount: 0 })
          }
          const existing = uniqueSecondaryOther.get(key)!
          existing.amount += distAmount
        })

      const utilityOptions = COST_GROUP_HIERARCHY['Utilities consumed'] || []
      const getNormalizedCG = (cg: string) => {
        if (utilityOptions.includes(cg)) return { main: 'Utilities consumed', sub: cg }
        if (cg === 'Utility') return { main: 'Utilities consumed', sub: 'Other' }
        return { main: cg, sub: 'Other' }
      }

      // Collect all unique cost groups from both data and hierarchy
      const hierarchyGroups = Object.keys(COST_GROUP_HIERARCHY)
      const dataGroups = new Set<string>()
      Array.from(uniqueByGlAndCG.values()).forEach(item => dataGroups.add(getNormalizedCG(item.cg).main))
      Array.from(uniqueSecondaryParent.values()).forEach(item => dataGroups.add(getNormalizedCG(item.costGroup).main))
      Array.from(uniqueSecondaryOther.values()).forEach(item => dataGroups.add(getNormalizedCG(item.costGroup).main))

      const allCostGroups = Array.from(new Set([...hierarchyGroups, ...dataGroups])).filter(Boolean)

      const amountByCostGroup: Record<string, number> = {}
      allCostGroups.forEach(cg => { amountByCostGroup[cg] = 0 })

      const utilitySubTotals: Record<string, number> = {}
      Array.from(uniqueByGlAndCG.values()).forEach((item) => {
        const norm = getNormalizedCG(item.cg)
        amountByCostGroup[norm.main] += item.amount

        if (norm.main === 'Utilities consumed') {
          const sub = (item.cg === 'Utilities consumed' || item.cg === 'Utility') 
                       ? (subCostGroupByGl[item.gl] || 'Other') 
                       : norm.sub
          utilitySubTotals[sub] = (utilitySubTotals[sub] || 0) + item.amount
        }
      })

      // Secondary Cost Segment logic
      const secondaryAmountByGroup: Record<string, number> = {}
      allCostGroups.forEach(cg => { secondaryAmountByGroup[cg] = 0 })
      const secondaryUtilitySubTotals: Record<string, number> = {}

      Array.from(uniqueSecondaryParent.entries()).forEach(([key, item]) => {
        if (item.costGroup === '-') return
        const norm = getNormalizedCG(item.costGroup)
        secondaryAmountByGroup[norm.main] += item.amount

        if (norm.main === 'Utilities consumed') {
          const parentCode = key.split('__')[0] || ''
          const sub = (item.costGroup === 'Utilities consumed' || item.costGroup === 'Utility') 
                       ? (subCostGroupByCC[parentCode] || 'Other') 
                       : norm.sub
          secondaryUtilitySubTotals[sub] = (secondaryUtilitySubTotals[sub] || 0) + item.amount
        }
      })

      // Other Cost Segment logic
      // User requested: Take the final Grand Total (last running_total) of all 'Other' head columns
      // and map that sum into the 'Secondary' column for 'Non Cost Expense'
      const otherFinalTotals = new Map<string, number>()
        ; (secondaryDistData as SecondaryDistributionRow[]).forEach((r) => {
          const childHead = String(r?.child_cc_head || '').trim().toUpperCase()
          if (childHead === 'OTHER') {
            const childCode = String(r?.child_cc_code || '').trim()
            otherFinalTotals.set(childCode, Number(r?.running_total) || 0)
          }
        })

      let totalOtherGrandTotal = 0
      Array.from(otherFinalTotals.values()).forEach(val => {
        totalOtherGrandTotal += val
      })

      if (!allCostGroups.includes('Non Cost Expense')) {
        allCostGroups.push('Non Cost Expense')
        amountByCostGroup['Non Cost Expense'] = 0
        secondaryAmountByGroup['Non Cost Expense'] = 0
      }
      secondaryAmountByGroup['Non Cost Expense'] = (secondaryAmountByGroup['Non Cost Expense'] || 0) + totalOtherGrandTotal

      // Zero out the 'Other' column to prevent double-counting
      const otherAmountByGroup: Record<string, number> = {}
      allCostGroups.forEach(cg => { otherAmountByGroup[cg] = 0 })

      const otherUtilitySubTotals: Record<string, number> = {
        ...Object.fromEntries(
          (COST_GROUP_HIERARCHY['Utilities consumed'] || []).map((k) => [k, 0])
        ),
      }

      setRows(allCostGroups.map((cg) => {
        const prim = amountByCostGroup[cg] || 0
        const sec = secondaryAmountByGroup[cg] || 0
        const oth = otherAmountByGroup[cg] || 0

        return {
          costGroup: cg,
          primaryAmount: prim,
          secondaryAmount: sec,
          otherAmount: oth,
          totalAmount: prim + sec + oth,
        }
      }))


      // Backend computations me utilities breakdown ke liye these subtotals use ho rahe hain:
      // - utilitySubTotals (Primary)
      // - secondaryUtilitySubTotals (Secondary)
      // - otherUtilitySubTotals (Other)
      // Requirement: hierarchy me jo main cost group label **"Utility"** show hota hai,
      // uske values ko **"Utilities consumed"** section ke sub-rows me show karna hai.
      //
      // Aaj-kal hierarchy me sirf "Utilities consumed" key exists hai, but DB/data me
      // "Utility" costGroup aa sakta hai. Isliye "Utility" ko treat as "Utilities consumed".

      // Ensure "Utility" label also rolls up under "Utilities consumed" section.
      const effectiveUtilityOptions = Array.from(new Set([
        ...utilityOptions,
      ]))

      const utilitySubKeysInRows = Object.keys(utilitySubTotals)
      const secondaryUtilitySubKeysInRows = Object.keys(secondaryUtilitySubTotals)
      const otherUtilitySubKeysInRows = Object.keys(otherUtilitySubTotals)

      const allSubKeys = Array.from(new Set([
        ...effectiveUtilityOptions,
        ...utilitySubKeysInRows,
        ...secondaryUtilitySubKeysInRows,
        ...otherUtilitySubKeysInRows,
      ])).filter(k => !effectiveUtilityOptions.includes(k)).sort()


      const finalSubKeys = [...utilityOptions, ...allSubKeys]


      const orderedSubRows: SubCostSegmentRow[] = finalSubKeys.map((name) => {
        const prim = utilitySubTotals[name] || 0
        const sec = secondaryUtilitySubTotals[name] || 0
        const oth = otherUtilitySubTotals[name] || 0
        return {
          subCostGroup: name,
          primaryAmount: prim,
          secondaryAmount: sec,
          otherAmount: oth,
          totalAmount: prim + sec + oth,
        }
      })
      setSubRows(orderedSubRows)
    } catch (e) {
      setError((e as Error).message || 'Failed to load cost summary data')
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={false}>
        <div className="max-w-6xl mx-auto mt-2">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Cost Summary</h1>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4 gap-2">
              <button
                onClick={loadData}
                className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                disabled={saving}
              >
                Refresh
              </button>

              <button
                onClick={async () => {
                  try {
                    setSaving(true)
                    setError('')
                    const payload = rows.map(r => ({
                      costGroup: r.costGroup,
                      primaryAmount: r.primaryAmount,
                      secondaryAmount: r.secondaryAmount,
                      otherAmount: r.otherAmount,
                      totalAmount: r.totalAmount,
                    }))
                    await saveCostSummary(payload)
                    setError('')
                  } catch (e) {
                    setError((e as Error).message || 'Failed to save cost summary')
                  } finally {
                    setSaving(false)
                  }
                }}
                className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                disabled={saving || loading || rows.length === 0}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>


            {loading && <div className="text-sm text-gray-500 py-6">Loading data...</div>}
            {error && <div className="text-sm text-red-600 py-3">{error}</div>}

            {!loading && !error && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-3 py-2 text-left text-blue-700 font-semibold w-[280px]">Cost Group</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold w-32">Primary</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold w-32">Secondary</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold w-32">Other</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-bold bg-blue-50 w-32">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const isUtilities = r.costGroup === 'Utilities consumed'
                      const isSelected = selectedCostGroup === r.costGroup
                      return (
                        <React.Fragment key={r.costGroup}>
                          <tr
                            className={`cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'
                              }`}
                            onClick={() => {
                              setSelectedCostGroup(r.costGroup)
                              if (isUtilities) setShowUtilitiesBreakdown((prev) => !prev)
                            }}
                          >
                            <td className="border border-gray-200 px-3 py-2 font-medium">
                              {isUtilities ? <span className="flex items-center gap-1"><span className="text-gray-400 w-4">{showUtilitiesBreakdown ? '▾' : '▸'}</span> {r.costGroup}</span> : r.costGroup}
                            </td>
                            <td className="border border-gray-200 px-3 py-2 text-right">{r.primaryAmount !== 0 ? fmt(r.primaryAmount) : fmt(0)}</td>
                            <td className="border border-gray-200 px-3 py-2 text-right">{r.secondaryAmount !== 0 ? fmt(r.secondaryAmount) : fmt(0)}</td>
                            <td className="border border-gray-200 px-3 py-2 text-right">{r.otherAmount !== 0 ? fmt(r.otherAmount) : fmt(0)}</td>
                            <td className="border border-gray-200 px-3 py-2 text-right font-bold bg-blue-50/50">{r.totalAmount !== 0 ? fmt(r.totalAmount) : fmt(0)}</td>
                          </tr>

                          {isUtilities &&
                            showUtilitiesBreakdown &&
                            subRows.map((sub) => (
                              <tr key={`util-${sub.subCostGroup}`} className="bg-gray-50/50">
                                <td className="border border-gray-200 px-3 py-2 pl-10 text-gray-600 text-xs">↳ {sub.subCostGroup}</td>
                                <td className="border border-gray-200 px-3 py-2 text-right text-gray-600 text-xs">{sub.primaryAmount !== 0 ? fmt(sub.primaryAmount) : fmt(0)}</td>
                                <td className="border border-gray-200 px-3 py-2 text-right text-gray-600 text-xs">{sub.secondaryAmount !== 0 ? fmt(sub.secondaryAmount) : fmt(0)}</td>
                                <td className="border border-gray-200 px-3 py-2 text-right text-gray-600 text-xs">{sub.otherAmount !== 0 ? fmt(sub.otherAmount) : fmt(0)}</td>
                                <td className="border border-gray-200 px-3 py-2 text-right text-gray-700 text-xs font-semibold bg-blue-50/30">{sub.totalAmount !== 0 ? fmt(sub.totalAmount) : fmt(0)}</td>
                              </tr>
                            ))}
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-blue-600 text-white font-bold">
                      <td className="border border-blue-700 px-3 py-3">Grand Total</td>
                      <td className="border border-blue-700 px-3 py-3 text-right">
                        {fmt(rows.reduce((sum, r) => sum + r.primaryAmount, 0))}
                      </td>
                      <td className="border border-blue-700 px-3 py-3 text-right">
                        {fmt(rows.reduce((sum, r) => sum + r.secondaryAmount, 0))}
                      </td>
                      <td className="border border-blue-700 px-3 py-3 text-right">
                        {fmt(rows.reduce((sum, r) => sum + r.otherAmount, 0))}
                      </td>
                      <td className="border border-blue-700 px-3 py-3 text-right text-yellow-300 text-lg">
                        {fmt(rows.reduce((sum, r) => sum + r.totalAmount, 0))}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>
      </FilterGate>
    </div>
  )
}

export default CostSummary