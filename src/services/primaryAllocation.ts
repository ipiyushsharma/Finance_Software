// Path: src/services/primaryAllocation.ts
// ============================================================

import type { GLCostingRow, SelectedGL } from '../types/primaryAllocation'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Fetch GL Ledger data (Allocate Base) ─────────────────────
export const fetchGLLedgerData = async (consolidate = false) => {
  const loc = consolidate ? 'Consolidate' : (localStorage.getItem('selectedLocation') || '')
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
  
  const res = await fetch(`/api/get-gl-ledger-data?${params}`)
  if (!res.ok) throw new Error('Failed to fetch GL Ledger data')
  const data = await res.json()
  return data.data || data || []
}

// ── Fetch all cost centers (Primary Calculation) ─────────────
export const fetchAllCostCenters = async (filters?: { location: string; periodFrom: string; periodTo: string; financial: string }) => {
  let url = `/users/company-info/${getCin()}/`
  
  if (filters) {
    const params = new URLSearchParams({
      location: filters.location,
      period_from: filters.periodFrom,
      period_to: filters.periodTo,
      financial_reporting: filters.financial,
    })
    url = `/users/filtered-cost-centers/${getCin()}?${params}`
  }

  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch cost centers')
  const data = await res.json()
  return data.cost_centers || data || [] // Handle both formats
}

// ── Fetch existing primary allocation data ────────────────────
export const fetchExistingPrimaryAllocation = async (gl_code: string, base: string) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const params = new URLSearchParams({
    gl_code,
    allocation_base: base,
    location: loc,
    period_from: pFrom,
    period_to: pTo,
    financial_reporting: fin,
  })

  const res = await fetch(`/users/get-primary-allocation-data/${cin}/?${params}`)
  if (!res.ok) return []
  const data = await res.json()
  return data.data || []
}

// ── Fetch all primary allocation data ────────────────────────
export const fetchAllPrimaryAllocations = async () => {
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

  const res = await fetch(`/users/get-primary-allocation-data/${cin}?${params}`)
  if (!res.ok) return []
  const data = await res.json()
  return data.data || []
}

// ── Save GL Costing (Create + Import) ────────────────────────
export const saveGLCosting = async (rows: GLCostingRow[]) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch('/users/save-gl-costing/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
      gl_costing: rows.map(r => ({
        gl_code: r.gl_code,
        gl_desc: r.gl_desc,
        cost_centre: r.cost_centre,
        name: r.name,
        amount: r.amount,
        head: r.head,
        dept: r.dept,
      })),
    }),
  })
  return res.json()
}

// ── Save Primary Allocation Data (Allocate Base) ──────────────
export const savePrimaryAllocationData = async (
  selectedGL: SelectedGL,
  rows: { head: string; code: string; name: string; dept: string; variable_of_bases: string; percent_variable_of_bases: string; flag?: string }[]
) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const primary_allocation = rows.map(r => ({
    gl_code: selectedGL.gl_code,
    gl_desc: selectedGL.gl_desc,
    amount: selectedGL.amount,
    base: selectedGL.base,
    head: r.head,
    cost_centre: r.code,
    name: r.name,
    dept: r.dept,
    variable_of_bases: r.variable_of_bases,
    percent_variable_of_bases: r.percent_variable_of_bases,
    flag: r.flag || 'Green Flag',
  }))

  const res = await fetch('/users/save-primary-allocation-data/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      cin, 
      primary_allocation,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin
    }),
  })
  return res.json()
}

// ── Export CSV ────────────────────────────────────────────────
export const exportGLCostingCSV = (rows: GLCostingRow[]) => {
  const headers = ['GL Code', 'GL Description', 'Cost Centre', 'Cost Centre Name', 'Amount', 'Head', 'Dept']
  const csvRows = [
    headers.join(','),
    ...rows.map(r => [
      `"${r.gl_code}"`, `"${r.gl_desc}"`, `"${r.cost_centre}"`,
      `"${r.name}"`, `"${r.amount}"`, `"${r.head}"`, `"${r.dept}"`,
    ].join(',')),
  ]
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'gl_entries.csv'
  a.click()
}

// ── Parse CSV ─────────────────────────────────────────────────
export const parseGLCostingCSV = (csv: string): GLCostingRow[] => {
  const lines = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const rows: GLCostingRow[] = []

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++ }
        else { inQuotes = !inQuotes }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim()); current = ''
      } else { current += ch }
    }
    result.push(current.trim())
    return result
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const cells = parseCSVLine(line)
    const gl_code = cells[0]?.replace(/"/g, '').trim() || ''
    const gl_desc = cells[1]?.replace(/"/g, '').trim() || ''
    const cost_centre = cells[2]?.replace(/"/g, '').trim() || ''
    const name = cells[3]?.replace(/"/g, '').trim() || ''
    const amount = cells[4]?.replace(/"/g, '').replace(/,/g, '').trim() || ''
    const head = cells[5]?.replace(/"/g, '').trim() || ''
    const dept = cells[6]?.replace(/"/g, '').trim() || ''

    if (gl_code || gl_desc || cost_centre) {
      const flag = (gl_code && gl_desc && cost_centre && amount && head && dept) ? 'Green Flag' : 'Red Flag'
      rows.push({
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
        gl_code, gl_desc, cost_centre, name, amount, head, dept, flag,
      })
    }
  }
  return rows
}

// ── SessionStorage helpers ────────────────────────────────────
export const storeSelectedGL = (gl: SelectedGL) => {
  sessionStorage.setItem('selectedGL', JSON.stringify(gl))
}

export const getStoredSelectedGL = (): SelectedGL | null => {
  try {
    const data = sessionStorage.getItem('selectedGL')
    return data ? JSON.parse(data) : null
  } catch { return null }
}

export const clearStoredSelectedGL = () => {
  sessionStorage.removeItem('selectedGL')
}