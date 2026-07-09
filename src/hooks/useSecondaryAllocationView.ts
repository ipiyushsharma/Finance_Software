import { useState, useEffect, useCallback } from 'react'
import { fetchAllSecondaryCalculations, saveSecondaryDistribution, fetchSecondaryDistribution } from '../services/secondaryAllocation'

export interface AllocationDataRow {
  parent_cost_center_code: string
  parent_cost_center_name: string
  parent_allocation_base: string
  parent_amount: number
  parent_cost_center_head: string
  cost_center_code: string
  cost_center_name: string
  cost_center_dept: string
  cost_center_head: string
  allocation_base: string
  child_column_total: number
  percent_variable_of_bases: string | number
}

export interface ParentRow {
  code: string
  name: string
  base: string
  amount: number
  head: string
  costGroup: string
}

export interface ChildCC {
  code: string
  name: string
  dept: string
  head: string
  columnTotal: number
}

export const useSecondaryAllocationView = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [parentRows, setParentRows] = useState<ParentRow[]>([])
  const [allChildCCs, setAllChildCCs] = useState<ChildCC[]>([])
  const [costCenterByHead, setCostCenterByHead] = useState<Record<string, ChildCC[]>>({})
  const [sortedHeads, setSortedHeads] = useState<string[]>([])
  
  const [finalDistributions, setFinalDistributions] = useState<Record<string, Record<string, number>>>({})
  const [runningSnapsPerRow, setRunningSnapsPerRow] = useState<Record<string, number>[]>([])
  const [finalRunningTotals, setFinalRunningTotals] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null)

  const processAllocationData = useCallback((rawData: AllocationDataRow[], costGroupByCC: Record<string, string>) => {

    if (!rawData || !rawData.length) {
      setParentRows([])
      return
    }

    // Step 1: Unique parent cost centers
    const parentMap: Record<string, ParentRow> = {}
    rawData.forEach(item => {
      const pCode = item.parent_cost_center_code
      if (pCode && !parentMap[pCode]) {
        parentMap[pCode] = {
          code: pCode,
          name: item.parent_cost_center_name || '',
          base: item.parent_allocation_base || '',
          amount: parseFloat(String(item.parent_amount)) || 0,
          head: item.parent_cost_center_head || '',
          costGroup: costGroupByCC[pCode.trim().toUpperCase()] || '',
        }
      }
    })
    const parents = Object.values(parentMap)

    // Step 2: Unique child cost centers
    const ccMap: Record<string, ChildCC> = {}
    rawData.forEach(item => {
      const code = item.cost_center_code
      if (code && !ccMap[code]) {
        ccMap[code] = {
          code: code,
          name: item.cost_center_name || '',
          dept: item.cost_center_dept || '',
          head: item.cost_center_head || 'Unknown',
          columnTotal: typeof item.child_column_total === 'number' ? item.child_column_total : parseFloat(item.child_column_total as string) || 0,
        }
      }
    })

    // Step 2.5: Sync child CC head with parent head when same code exists in both
    // This ensures consistency: a cost center that is "Cost Pool" as parent should also be "Cost Pool" as child
    Object.keys(ccMap).forEach(code => {
      if (parentMap[code]) {
        ccMap[code].head = parentMap[code].head
      }
    })

    // Step 3: Group child columns by head
    const byHead: Record<string, ChildCC[]> = {}
    Object.values(ccMap).forEach(info => {
      const hd = info.head || 'Unknown'
      if (!byHead[hd]) byHead[hd] = []
      byHead[hd].push(info)
    })
    const headOrder = ['Production', 'Support Center', 'Utility', 'Cost Pool', 'Other']
    const heads = Object.keys(byHead).sort((a, b) => {
      const ia = headOrder.indexOf(a)
      const ib = headOrder.indexOf(b)
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
    })

    // Step 3.5: Flat ordered list of all child CCs
    const children: ChildCC[] = []
    heads.forEach(h => {
      (byHead[h] || []).forEach(cc => children.push(cc))
    })

    // Step 4: percent map -> parentCode -> childCode -> percent
    const percentMap: Record<string, Record<string, number>> = {}
    rawData.forEach(item => {
      const pCode = item.parent_cost_center_code
      const cCode = item.cost_center_code
      if (!percentMap[pCode]) percentMap[pCode] = {}
      const pStr = (item.percent_variable_of_bases || '').toString().replace('%', '').trim()
      percentMap[pCode][cCode] = parseFloat(pStr) || 0
    })

    // Step 5: Identify which CCs should be zeroed (Reciprocal)
    const shouldBeZero = (code: string) => {
      const parent = parentMap[code]
      if (!parent) return false
      return parent.head === 'Cost Pool' || parent.head === 'Support Center' || parent.head === 'Utility'
    }

    // Step 6: Separate reciprocal and non-reciprocal CCs
    const reciprocalCCs = parents.filter(p => shouldBeZero(p.code)).map(p => p.code)
    const nonReciprocalCCs = parents.filter(p => !shouldBeZero(p.code)).map(p => p.code)

    // Step 7: Build C vector (Production only receives, does not distribute)
    const n = reciprocalCCs.length
    const C = reciprocalCCs.map((rCode) => {
      let val = ccMap[rCode]?.columnTotal || 0
      nonReciprocalCCs.forEach(nrCode => {
        const nrParent = parentMap[nrCode]
        if (nrParent?.head === 'Production' || nrParent?.head === 'Other') return
        const nrTotal = ccMap[nrCode]?.columnTotal || 0
        
        // Calculate total percentage for non-Other receivers
        let totalAllowedPct = 0
        Object.keys(percentMap[nrCode] || {}).forEach(targetCode => {
          if (targetCode !== nrCode && ccMap[targetCode]?.head !== 'Other') {
            totalAllowedPct += percentMap[nrCode][targetCode] || 0
          }
        })
        
        const pct = percentMap[nrCode]?.[rCode] || 0
        if (totalAllowedPct > 0) {
          val += (nrTotal * pct) / totalAllowedPct
        }
      })
      return val
    })

    // Step 8: Build A matrix
    const A = Array.from({ length: n }, () => Array(n).fill(0))
    reciprocalCCs.forEach((rowCode, i) => {
      reciprocalCCs.forEach((colCode, j) => {
        if (i !== j) {
          // Calculate total percentage for non-Other receivers from this column
          let totalAllowedPct = 0
          Object.keys(percentMap[colCode] || {}).forEach(targetCode => {
            if (targetCode !== colCode && ccMap[targetCode]?.head !== 'Other') {
              totalAllowedPct += percentMap[colCode][targetCode] || 0
            }
          })

          const pct = percentMap[colCode]?.[rowCode] || 0
          if (totalAllowedPct > 0) {
            A[i][j] = pct / totalAllowedPct
          }
        }
      })
    })

    // Step 9: Build (I - A) matrix
    const IminusA = A.map((row, i) =>
      row.map((val, j) => (i === j ? 1 - val : -val))
    )

    // Step 10: Gaussian Elimination
    function gaussianElimination(matrix: number[][], vector: number[]) {
      const n = vector.length
      const aug = matrix.map((row, i) => [...row, vector[i]])

      for (let col = 0; col < n; col++) {
        let maxRow = col
        for (let row = col + 1; row < n; row++) {
          if (Math.abs(aug[row][col]) > Math.abs(aug[maxRow][col])) {
            maxRow = row
          }
        }
        [aug[col], aug[maxRow]] = [aug[maxRow], aug[col]]

        if (Math.abs(aug[col][col]) < 1e-12) continue

        for (let row = 0; row < n; row++) {
          if (row === col) continue
          const factor = aug[row][col] / aug[col][col]
          for (let k = col; k <= n; k++) {
            aug[row][k] -= factor * aug[col][k]
          }
        }
      }

      return aug.map((row, i) =>
        Math.abs(row[i]) < 1e-12 ? 0 : row[n] / row[i]
      )
    }

    const X = gaussianElimination(IminusA, C)
    const reciprocalAmounts: Record<string, number> = {}
    reciprocalCCs.forEach((code, i) => {
      reciprocalAmounts[code] = X[i]
    })

    // Step 11: Calculate distributions for ALL parents
    const rTotals: Record<string, number> = {}
    children.forEach(cc => {
      rTotals[cc.code] = cc.columnTotal
    })

    const finalDists: Record<string, Record<string, number>> = {}
    parents.forEach(p => {
      finalDists[p.code] = {}
      children.forEach(cc => {
        finalDists[p.code][cc.code] = 0
      })
    })

    parents.forEach((parent) => {
      const pCode = parent.code

      // Production and Other only receive, do not distribute to anyone
      if (parent.head === 'Production' || parent.head === 'Other') {
        children.forEach(cc => {
          finalDists[pCode][cc.code] = 0
        })
        return
      }

      const isReciprocal = reciprocalAmounts[pCode] !== undefined
      const amountToDistribute = isReciprocal
        ? reciprocalAmounts[pCode]
        : (ccMap[pCode]?.columnTotal || 0)

      // Calculate total percentage for non-Other receivers
      let totalAllowedPct = 0
      children.forEach(cc => {
        if (cc.code !== pCode && cc.head !== 'Other') {
          totalAllowedPct += percentMap[pCode]?.[cc.code] || 0
        }
      })

      children.forEach(cc => {
        if (cc.code === pCode) {
          finalDists[pCode][cc.code] = -amountToDistribute
        } else if (cc.head === 'Other') {
          finalDists[pCode][cc.code] = 0
        } else {
          const pct = percentMap[pCode]?.[cc.code] || 0
          if (totalAllowedPct > 0) {
            // Scale percentage so that the total distributed to others equals amountToDistribute
            finalDists[pCode][cc.code] = (amountToDistribute * pct) / totalAllowedPct
          } else {
            finalDists[pCode][cc.code] = 0
          }
        }
      })

      children.forEach(cc => {
        rTotals[cc.code] += finalDists[pCode][cc.code]
      })
    })

    // Step 12: Running totals per row for rendering
    const renderRunningTotals: Record<string, number> = {}
    children.forEach(cc => {
      renderRunningTotals[cc.code] = cc.columnTotal
    })

    const snaps: Record<string, number>[] = []
    parents.forEach((parent) => {
      const pCode = parent.code
      children.forEach(cc => {
        renderRunningTotals[cc.code] += finalDists[pCode][cc.code]
      })
      snaps.push({ ...renderRunningTotals })
    })

    setParentRows(parents)
    setAllChildCCs(children)
    setCostCenterByHead(byHead)
    setSortedHeads(heads)
    setFinalDistributions(finalDists)
    setRunningSnapsPerRow(snaps)
    setFinalRunningTotals(rTotals)
  }, [])

  const updateCostGroup = useCallback((rowIndex: number, value: string) => {
    setParentRows(prev => prev.map((row, i) =>
      i === rowIndex ? { ...row, costGroup: value } : row
    ))
  }, [])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [resData, secondaryDistResp] = await Promise.all([
        fetchAllSecondaryCalculations(),
        fetchSecondaryDistribution(),
      ])

      const savedDistRows = Array.isArray(secondaryDistResp) ? secondaryDistResp : []
      const costGroupByCC = savedDistRows.reduce((acc: Record<string, string>, row: any) => {
        const ccCode = String(row?.parent_code || '').trim().toUpperCase()
        const costGroup = String(row?.cost_group || '').trim()
        if (ccCode && costGroup) {
          acc[ccCode] = costGroup
        }
        return acc
      }, {} as Record<string, string>)

      processAllocationData(resData, costGroupByCC)
    } catch (err) {
      setError((err as Error).message || 'Failed to load data.')
    } finally {
      setLoading(false)
    }
  }, [processAllocationData])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Formatting utilities
  const formatCurrency = (amount: number, showFullPrecision = false) => {
    const opts = showFullPrecision
        ? { style: 'currency' as const, currency: 'INR', minimumFractionDigits: 3, maximumFractionDigits: 3 }
        : { style: 'currency' as const, currency: 'INR', minimumFractionDigits: 2 }
    return new Intl.NumberFormat('en-IN', opts).format(amount).replace(/^[^0-9-]+/, '')
  }

  // Calculate grand total for FixedTable compatibility
  const grandTotal = parentRows.reduce((sum, p) => sum + p.amount, 0)

  const handleSaveDistribution = useCallback(async () => {
    if (!confirm('Save secondary allocation view data to database?')) return
    setSaving(true)
    setSaveMessage('')
    try {
      const payload: Record<string, string | number>[] = []
      parentRows.forEach((parent, rowIndex) => {
        const dist = finalDistributions[parent.code] || {}
        const snap = runningSnapsPerRow[rowIndex] || {}
        const rowTotal = allChildCCs.reduce((sum, cc) => sum + (dist[cc.code] || 0), 0)
        allChildCCs.forEach((cc) => {
          payload.push({
            parent_code: parent.code,
            parent_name: parent.name,
            parent_head: parent.head,
            allocation_base: parent.base,
            parent_amount: parent.amount,
            cost_group: parent.costGroup || '',
            child_cc_code: cc.code,
            child_cc_name: cc.name,
            child_cc_dept: cc.dept,
            child_cc_head: cc.head,
            distribution_amount: dist[cc.code] || 0,
            running_total: snap[cc.code] || 0,
            row_total: rowTotal,
          })
        })
      })

      const result = await saveSecondaryDistribution(payload)
      if (result?.message) {
        setSaveMessage(`✅ ${result.message}`)
      } else {
        setSaveMessage(`❌ ${result?.error || 'Save failed'}`)
      }
    } catch {
      setSaveMessage('❌ Save failed due to network/server error')
    } finally {
      setSaving(false)
      setTimeout(() => setSaveMessage(''), 4000)
    }
  }, [parentRows, finalDistributions, runningSnapsPerRow, allChildCCs])

  return {
    loading,
    error,
    parentRows,
    allChildCCs,
    costCenterByHead,
    sortedHeads,
    finalDistributions,
    runningSnapsPerRow,
    finalRunningTotals,
    formatCurrency,
    grandTotal,
    saving,
    saveMessage,
    handleSaveDistribution,
    selectedRowIndex, setSelectedRowIndex,
    updateCostGroup,
  }
}
