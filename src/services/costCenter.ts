// Path: src/services/costCenter.ts
// ============================================================

import type { CostCenter } from '../types/costCenter'

const BASE = '/users'

// ── GET cost centers from company info ──────────────────────
export const fetchCostCenters = async (cin: string): Promise<CostCenter[]> => {
  const res = await fetch(`${BASE}/company-info/${cin}/`)
  if (!res.ok) throw new Error('Failed to fetch company info')
  const data = await res.json()
  return (data.cost_centers || []).map((cc: Record<string, string>, i: number) => ({
    id: String(i),
    code: cc.code || '',
    name: cc.name || '',
    head: cc.head || '',
    additionalInfo: cc.additional_info || '',
    flag: cc.flag || 'Red Flag',
  }))
}

// ── POST save cost centers ───────────────────────────────────
export const saveCostCenters = async (
  cin: string,
  costCenters: CostCenter[],
  selections: { location: string; periodFrom: string | null; periodTo: string | null; financial: string }
): Promise<{ message?: string; error?: string; duplicates?: string[] }> => {
  const res = await fetch(`${BASE}/save-cost-centers/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      cost_centers: costCenters.map(cc => ({
        code: cc.code,
        name: cc.name,
        head: cc.head,
        additional_info: cc.additionalInfo,
      })),
      location: selections.location,
      period_from: selections.periodFrom,
      period_to: selections.periodTo,
      financial_reporting: selections.financial,
    }),
  })
  return res.json()
}

// ── GET dashboard selections ─────────────────────────────────
export const fetchDashboardSelections = async (cin: string) => {
  const res = await fetch(`${BASE}/get-dashboard-selections/${cin}/`)
  if (!res.ok) return null
  return res.json()
}