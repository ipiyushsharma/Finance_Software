// Path: src/services/allocation.ts
// ============================================================

import type { SelectedParent, BasisAllocationRecord } from '../types/allocation'

const BASE = '/users'
const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Fetch cost centers by head ────────────────────────────
export const fetchCostCentersByHead = async (head: string) => {
  const res = await fetch(`${BASE}/cost-centers/${getCin()}/${head}/`)
  if (!res.ok) throw new Error('Failed to fetch cost centers')
  return res.json()
}

// ── Fetch variable apportionment parents ─────────────────
export const fetchVariableParents = async () => {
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

  const res = await fetch(`${BASE}/variable-apportionment-parents/${getCin()}/?${params}`)
  if (!res.ok) return []
  return res.json()
}

// ── Fetch variable data by head + base ───────────────────
export const fetchVariableByHeadBase = async (head: string, base: string) => {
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

  const res = await fetch(`${BASE}/variable-apportionment/${getCin()}/${encodeURIComponent(head)}/${encodeURIComponent(base)}/?${params}`)
  if (!res.ok) return []
  return res.json()
}

// ── Fetch variable data by parent ────────────────────────
export const fetchVariableByParent = async (parent_code: string, parent_base: string) => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch(`${BASE}/variable-apportionment-by-parent/${getCin()}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      parent_code, 
      parent_base,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
    }),
  })
  if (!res.ok) return []
  return res.json()
}

// ── Fetch all cost centers (for variable table) ───────────
export const fetchAllCostCenters = async () => {
  const res = await fetch(`${BASE}/company-info/${getCin()}/`)
  if (!res.ok) throw new Error('Failed to fetch company info')
  const data = await res.json()
  return data.cost_centers || []
}

// ── Save basis allocations ────────────────────────────────
export const saveBasisAllocations = async (allocations: object[]) => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch(`${BASE}/save-basis-allocations/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      cin: getCin(), 
      allocations,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
    }),
  })
  return res.json()
}

// ── Save variable apportionment ───────────────────────────
export const saveVariableApportionment = async (
  variable_apportionment: object[],
  selected_data: SelectedParent[]
) => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch(`${BASE}/save-variable-apportionment/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      cin: getCin(), 
      variable_apportionment, 
      selected_data,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
    }),
  })
  return res.json()
}

// ── Fetch basis allocations ───────────────────────────────
export const fetchBasisAllocations = async (): Promise<BasisAllocationRecord[]> => {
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

  const res = await fetch(`${BASE}/basis-allocations/${getCin()}/?${params}`)
  if (!res.ok) throw new Error('Failed to fetch basis allocations')
  return res.json()
}

// ── Save basis apportionment ──────────────────────────────
export const saveBasisApportionment = async (apportionment: object[]) => {
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch(`${BASE}/save-basis-apportionment/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      cin: getCin(), 
      apportionment,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
    }),
  })
  return res.json()
}

// ── SessionStorage helpers (parent data pass karne ke liye) ──
export const storeParent = (parent: SelectedParent) => {
  sessionStorage.setItem('allocationParent', JSON.stringify(parent))
}

export const getStoredParent = (): SelectedParent | null => {
  try {
    const data = sessionStorage.getItem('allocationParent')
    return data ? JSON.parse(data) : null
  } catch { return null }
}

export const clearStoredParent = () => {
  sessionStorage.removeItem('allocationParent')
}