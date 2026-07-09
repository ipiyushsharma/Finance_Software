// Path: src/services/secondaryAllocation.ts

import type {
  SecondaryCostCenterRow,
  SelectedParentAllocation,
  SecondaryCalcRow,
} from '../types/secondaryAllocation'

const getCin = () => {
  try { return localStorage.getItem('cin') || '' } catch { return '' }
}

// ── Fetch saved primary distribution (cost centers with totals) ──
export const fetchSavedPrimaryDistribution = async () => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''
  
  if (!loc || !pFrom || !pTo || !fin) return []
  
  const params = new URLSearchParams({
    location: loc,
    period_from: pFrom,
    period_to: pTo,
    financial_reporting: fin,
  })
  
  const res = await fetch(`/api/secondary/get-saved-primary-distribution?${params}`)
  if (!res.ok) throw new Error('Failed to fetch primary distribution data')
  const data = await res.json()
  return data.data || []
}

// ── Fetch saved secondary parents (green flag markers) ───────
export const fetchSavedSecondaryParents = async () => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''
  
  if (!loc || !pFrom || !pTo || !fin) return []
  
  const params = new URLSearchParams({
    location: loc,
    period_from: pFrom,
    period_to: pTo,
    financial_reporting: fin,
  })
  
  const res = await fetch(`/api/secondary/get-saved-secondary-parents?${params}`)
  if (!res.ok) throw new Error('Failed to fetch saved secondary parents')
  const data = await res.json()
  return data.data || []
}

// ── Fetch secondary calculation data for a specific parent ───
export const fetchSecondaryCalculation = async (parentCode: string) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const params = new URLSearchParams({
    parent_code: parentCode,
    location: loc,
    period_from: pFrom,
    period_to: pTo,
    financial_reporting: fin,
  })

  const res = await fetch(`/api/secondary/get-secondary-calculation/${cin}?${params}`)
  if (!res.ok) throw new Error('Failed to fetch secondary calculation data')
  const data = await res.json()
  return data.data || []
}

// ── Fetch all secondary calculation data across all parents ───
export const fetchAllSecondaryCalculations = async () => {
  const cin = getCin()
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

  const res = await fetch(`/api/secondary/get-secondary-calculation/${cin}?${params}`)
  if (!res.ok) throw new Error('Failed to fetch secondary calculations')
  const data = await res.json()
  return data.data || []
}

export const saveSecondaryDistribution = async (records: object[]) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch('/api/secondary/save-secondary-distribution', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
      records,
    }),
  })
  return res.json()
}

export const fetchSecondaryDistribution = async () => {
  const cin = getCin()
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

  const res = await fetch(`/api/secondary/get-secondary-distribution/${cin}?${params}`)
  if (!res.ok) throw new Error('Failed to fetch secondary distribution')
  const data = await res.json()
  return data.data || []
}

// ── Save secondary calculation ────────────────────────────────
export const saveSecondaryCalculation = async (
  parentAllocation: SelectedParentAllocation,
  rows: SecondaryCalcRow[]
) => {
  const cin = getCin()

  const secondary_calculation = rows.map(r => ({
    allocation_base: parentAllocation.base,
    cost_center_code: r.code,
    cost_center_name: r.name,
    cost_center_dept: r.dept,
    variable_of_bases: r.variable_of_bases,
    percent_variable_of_bases: r.percent_variable_of_bases,
    flag: r.flag,
    amount: parentAllocation.amount,
  }))

  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch('/api/secondary/save-secondary-calculation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
      parent_allocation: {
        code: parentAllocation.code,
        name: parentAllocation.name,
        head: parentAllocation.head,
        base: parentAllocation.base,
        amount: parentAllocation.amount,
      },
      secondary_calculation,
    }),
  })
  return res.json()
}

// ── SessionStorage helpers ────────────────────────────────────
export const storeSelectedParent = (parent: SelectedParentAllocation) => {
  sessionStorage.setItem('selectedParentAllocation', JSON.stringify(parent))
}

export const getStoredSelectedParent = (): SelectedParentAllocation | null => {
  try {
    const data = sessionStorage.getItem('selectedParentAllocation')
    return data ? JSON.parse(data) : null
  } catch { return null }
}

export const clearStoredSelectedParent = () => {
  sessionStorage.removeItem('selectedParentAllocation')
}

// ── Export CSV ────────────────────────────────────────────────
export const exportSecondaryAllocationCSV = (rows: SecondaryCostCenterRow[]) => {
  const headers = ['Head', 'Code', 'Name', 'Dept', 'Amount', 'Allocation Base', 'Flag']
  const csvRows = [
    headers.join(','),
    ...rows.map(r => [
      `"${r.head}"`, `"${r.code}"`, `"${r.name}"`,
      `"${r.dept}"`, `"${r.amount}"`, `"${r.base}"`, `"${r.flag}"`,
    ].join(',')),
  ]
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'secondary_allocation.csv'
  a.click()
}

export const exportSecondaryCalcCSV = (
  rows: SecondaryCalcRow[],
  parent: SelectedParentAllocation
) => {
  const headers = ['Head', 'Code', 'Name', 'Dept', 'Variable of Bases', '% Variable of Bases', 'Flag']
  const csvRows = [
    `# Parent: ${parent.code} | ${parent.name} | Base: ${parent.base}`,
    headers.join(','),
    ...rows.map(r => [
      `"${r.head}"`, `"${r.code}"`, `"${r.name}"`, `"${r.dept}"`,
      `"${r.variable_of_bases}"`, `"${r.percent_variable_of_bases}"`, `"${r.flag}"`,
    ].join(',')),
  ]
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'secondary_calculation.csv'
  a.click()
}