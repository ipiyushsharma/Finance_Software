import React from 'react'
import { FilterGate } from '../../components/FilterGate'
import { COST_GROUP_HIERARCHY } from '../../data/hierarchies'
import { fetchSecondaryDistribution } from '../../services/secondaryAllocation'
import { fetchCostGroups } from '../../services/costGroup'
import { fetchCostGroupWithCostCenters } from '../../services/costGroupWithCostCenter'

interface PrimaryDistributionRow {
  gl_code: string
  amount: string | number
  cost_group_gl?: string
  cost_group?: string
}

interface SecondaryDistributionRow {
  parent_code?: string
  cost_group?: string
  parent_amount?: string | number
}

interface SummaryRow {
  costGroup: string
  amount: number
}

interface CostGroupMapRow {
  gl_code?: string
  sub_cost_group?: string
}

interface CostGroupCCMapRow {
  cost_center_code?: string
  sub_cost_group?: string
}

interface SubCostSegmentRow {
  subCostGroup: string
  amount: number
}

const CostSegment: React.FC = () => {
  const [rows, setRows] = React.useState<SummaryRow[]>([])
  const [utilitiesSubRows, setUtilitiesSubRows] = React.useState<SubCostSegmentRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [selectedCostGroup, setSelectedCostGroup] = React.useState<string | null>(null)
  const [showUtilitiesBreakdown, setShowUtilitiesBreakdown] = React.useState(false)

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

      const [primaryRes, secondaryData, costGroupRes, costGroupCcRes] = await Promise.all([
        fetch(`/users/get-primary-distribution/${cin}/?${params}`),
        fetchSecondaryDistribution(),
        fetchCostGroups(),
        fetchCostGroupWithCostCenters(),
      ])
      if (!primaryRes.ok) throw new Error('Failed to fetch primary distribution')

      const primaryJson = await primaryRes.json()
      const primaryData: PrimaryDistributionRow[] = Array.isArray(primaryJson?.data) ? primaryJson.data : []

      const costGroupRows: CostGroupMapRow[] = Array.isArray(costGroupRes)
        ? costGroupRes
        : Array.isArray((costGroupRes as { rows?: CostGroupMapRow[] })?.rows)
          ? (costGroupRes as { rows: CostGroupMapRow[] }).rows
          : []
      const subCostGroupByGl = costGroupRows.reduce((acc: Record<string, string>, row: CostGroupMapRow) => {
        const gl = String(row?.gl_code || '').trim().toUpperCase()
        const sub = String(row?.sub_cost_group || '').trim()
        if (gl && sub && !acc[gl]) acc[gl] = sub
        return acc
      }, {})
      const costGroupCcRows: CostGroupCCMapRow[] = Array.isArray((costGroupCcRes as { rows?: CostGroupCCMapRow[] })?.rows)
        ? (costGroupCcRes as { rows: CostGroupCCMapRow[] }).rows
        : []
      const subCostGroupByCC = costGroupCcRows.reduce<Record<string, string>>((acc, row) => {
        const cc = String(row?.cost_center_code || '').trim().toUpperCase()
        const sub = String(row?.sub_cost_group || '').trim()
        if (cc && sub && !acc[cc]) acc[cc] = sub
        return acc
      }, {})

      // Primary: dedupe GL x cost_group
      const uniquePrimary = new Map<string, { costGroup: string; amount: number }>()
      primaryData.forEach((r) => {
        const gl = String(r.gl_code || '').trim().toUpperCase()
        const costGroup = String(r.cost_group_gl || r.cost_group || '').trim()
        const amount = Number(r.amount) || 0
        if (!gl || !costGroup) return
        const key = `${gl}__${costGroup}`
        if (!uniquePrimary.has(key)) {
          uniquePrimary.set(key, { costGroup, amount })
        }
      })

      // Secondary: dedupe parent x cost_group
      const uniqueSecondary = new Map<string, { costGroup: string; amount: number }>()
      ;(secondaryData as SecondaryDistributionRow[]).forEach((r) => {
        const parentCode = String(r.parent_code || '').trim().toUpperCase()
        const costGroup = String(r.cost_group || '').trim()
        const amount = Number(r.parent_amount) || 0
        if (!parentCode || !costGroup) return
        const key = `${parentCode}__${costGroup}`
        if (!uniqueSecondary.has(key)) {
          uniqueSecondary.set(key, { costGroup, amount })
        }
      })

      // Collect all unique cost groups from both data and hierarchy
      const hierarchyGroups = Object.keys(COST_GROUP_HIERARCHY)
      const dataGroups = new Set<string>()
      Array.from(uniquePrimary.values()).forEach(item => dataGroups.add(item.costGroup))
      Array.from(uniqueSecondary.values()).forEach(item => dataGroups.add(item.costGroup))

      const allCostGroups = Array.from(new Set([...hierarchyGroups, ...dataGroups])).filter(Boolean)

      const primaryAmountByGroup: Record<string, number> = {}
      allCostGroups.forEach(cg => { primaryAmountByGroup[cg] = 0 })
      const primaryUtilitySubTotals: Record<string, number> = {}

      Array.from(uniquePrimary.values()).forEach((item) => {
        if (item.costGroup in primaryAmountByGroup) {
          primaryAmountByGroup[item.costGroup] += item.amount
        } else {
          primaryAmountByGroup[item.costGroup] = (primaryAmountByGroup[item.costGroup] || 0) + item.amount
        }
      })
      Array.from(uniquePrimary.entries()).forEach(([key, item]) => {
        if (item.costGroup !== 'Utilities consumed') return
        const gl = key.split('__')[0] || ''
        const sub = subCostGroupByGl[gl] || 'Other'
        primaryUtilitySubTotals[sub] = (primaryUtilitySubTotals[sub] || 0) + item.amount
      })

      const secondaryAmountByGroup: Record<string, number> = {}
      allCostGroups.forEach(cg => { secondaryAmountByGroup[cg] = 0 })
      const secondaryUtilitySubTotals: Record<string, number> = {}

      Array.from(uniqueSecondary.values()).forEach((item) => {
        if (item.costGroup in secondaryAmountByGroup) {
          secondaryAmountByGroup[item.costGroup] += item.amount
        } else if (item.costGroup !== '-') {
          secondaryAmountByGroup[item.costGroup] = (secondaryAmountByGroup[item.costGroup] || 0) + item.amount
        }
      })
      Array.from(uniqueSecondary.entries()).forEach(([key, item]) => {
        if (item.costGroup !== 'Utilities consumed') return
        const parentCode = key.split('__')[0] || ''
        const sub = subCostGroupByCC[parentCode] || 'Other'
        secondaryUtilitySubTotals[sub] = (secondaryUtilitySubTotals[sub] || 0) + item.amount
      })

      const mergedRows = allCostGroups.map((costGroup) => ({
        costGroup,
        amount: (primaryAmountByGroup[costGroup] || 0) + (secondaryAmountByGroup[costGroup] || 0),
      }))
      setRows(mergedRows)

      const utilityOptions = COST_GROUP_HIERARCHY['Utilities consumed'] || []
      const mergedUtilitySubTotals: Record<string, number> = {}
      const allUtilitySubs = new Set<string>([
        ...utilityOptions,
        ...Object.keys(primaryUtilitySubTotals),
        ...Object.keys(secondaryUtilitySubTotals),
      ])
      allUtilitySubs.forEach((name) => {
        mergedUtilitySubTotals[name] = (primaryUtilitySubTotals[name] || 0) + (secondaryUtilitySubTotals[name] || 0)
      })
      const orderedSubRows: SubCostSegmentRow[] = [
        ...utilityOptions.map((name) => ({ subCostGroup: name, amount: mergedUtilitySubTotals[name] || 0 })),
        ...Object.keys(mergedUtilitySubTotals)
          .filter((name) => !utilityOptions.includes(name))
          .sort()
          .map((name) => ({ subCostGroup: name, amount: mergedUtilitySubTotals[name] || 0 })),
      ]
      setUtilitiesSubRows(orderedSubRows)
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
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Cost Segment</h1>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={loadData} className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
                Refresh
              </button>
            </div>

            {loading && <div className="text-sm text-gray-500 py-6">Loading data...</div>}
            {error && <div className="text-sm text-red-600 py-3">{error}</div>}

            {!loading && !error && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-3 py-2 text-left text-blue-700 font-semibold">Cost Group</th>
                      <th className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const isUtilities = r.costGroup === 'Utilities consumed'
                      return (
                        <React.Fragment key={r.costGroup}>
                          <tr
                            className={`cursor-pointer transition-colors ${
                              selectedCostGroup === r.costGroup
                                ? 'bg-blue-50 border-l-4 border-l-blue-500'
                                : 'hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              setSelectedCostGroup(r.costGroup)
                              if (isUtilities) setShowUtilitiesBreakdown((prev) => !prev)
                            }}
                          >
                            <td className="border border-gray-200 px-3 py-2">
                              {isUtilities ? `${showUtilitiesBreakdown ? '▾' : '▸'} ${r.costGroup}` : r.costGroup}
                            </td>
                            <td className="border border-gray-200 px-3 py-2 text-right font-medium">{fmt(r.amount)}</td>
                          </tr>
                          {isUtilities &&
                            showUtilitiesBreakdown &&
                            utilitiesSubRows.map((sub) => (
                              <tr key={`summary-util-${sub.subCostGroup}`} className="bg-blue-50/40">
                                <td className="border border-gray-200 px-3 py-2 pl-10 text-gray-700">{sub.subCostGroup}</td>
                                <td className="border border-gray-200 px-3 py-2 text-right text-gray-700">{fmt(sub.amount)}</td>
                              </tr>
                            ))}
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-blue-600 text-white font-bold">
                      <td className="border border-blue-700 px-3 py-2">Grand Total</td>
                      <td className="border border-blue-700 px-3 py-2 text-right">
                        {fmt(rows.reduce((sum, r) => sum + r.amount, 0))}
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

export default CostSegment