// Path: src/services/primaryAllocationView.ts
// ============================================================

import type {
  FixedRow, CCHeader, HeadGroup, ScrollableRow
} from '../types/primaryAllocationView'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

// ── Fetch GL Costing distribution ────────────────────────────
export const fetchGLCostingDistribution = async () => {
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

  const res = await fetch(`/users/get-gl-costing-distribution/${getCin()}/?${params}`)
  if (!res.ok) throw new Error('Failed to fetch GL Costing distribution')
  return res.json()
}

// ── Fetch Primary Allocation Data ────────────────────────────
export const fetchPrimaryAllocationData = async () => {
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

  const res = await fetch(`/users/get-primary-allocation-data/${getCin()}/?${params}`)
  if (!res.ok) throw new Error('Failed to fetch Primary Allocation data')
  return res.json()
}

// ── Build rows from GL Costing distribution ───────────────────
export const buildFromGLCosting = (
  data: { gl_code: string; account_description: string; account_group: string; amount: number; cost_centre_amounts: Record<string, number> }[],
  costCentres: string[],
  headStructure: HeadGroup[],
  costGroupByGlCode: Record<string, string> = {}
): { fixedRows: FixedRow[]; scrollableRows: ScrollableRow[]; headers: CCHeader[]; headGroups: HeadGroup[] } => {

  // Flat list of CC headers preserving head order
  const headers: CCHeader[] = headStructure.flatMap(g =>
    g.cost_centres.map(cc => ({ ...cc, head: g.head }))
  )

  const fixedRows: FixedRow[] = data.map(item => ({
    gl_code: item.gl_code,
    account_description: item.account_description,
    account_group: item.account_group || '',
    amount: Number(item.amount) || 0,
  }))

  const scrollableRows: ScrollableRow[] = data.map(item => {
    const cc_amounts: Record<string, number> = {}
    costCentres.forEach(cc => {
      cc_amounts[cc] = item.cost_centre_amounts?.[cc] ?? 0
    })
    const total = Object.values(cc_amounts).reduce((s, v) => s + v, 0)
    const diff  = Math.abs(item.amount - total)
    const mappedCostGroup = costGroupByGlCode[String(item.gl_code || '').trim().toUpperCase()] || ''
    return {
      allocation_base: '',
      cost_group: mappedCostGroup,
      cc_amounts,
      adjustment: '',
      total,
      checked: diff < 0.01 ? 'Match' : 'Mismatch',
    }
  })

  return { fixedRows, scrollableRows, headers, headGroups: headStructure }
}

// ── Build rows from Primary Allocation Data (% based) ────────
export const buildFromPrimaryAllocation = (
  records: {
    gl_code: string; gl_desc: string; account_group: string; amount: number;
    base: string; head: string; cost_centre: string;
    name: string; dept: string;
    variable_of_bases: string; percent_variable_of_bases: string;
    location?: string;
  }[],
  costGroupByGlCode: Record<string, string> = {}
): { fixedRows: FixedRow[]; scrollableRows: ScrollableRow[]; headers: CCHeader[]; headGroups: HeadGroup[] } => {

  // Group by GL Code
  const glMap = new Map<string, typeof records>()
  records.forEach(r => {
    if (!glMap.has(r.gl_code)) glMap.set(r.gl_code, [])
    glMap.get(r.gl_code)!.push(r)
  })

  // Build CC headers (unique, head-grouped)
  const ccMap = new Map<string, CCHeader>()
  const headMap = new Map<string, CCHeader[]>()

  records.forEach(r => {
    if (!ccMap.has(r.cost_centre)) {
      const cc: CCHeader = {
        code: r.cost_centre,
        name: r.name,
        dept: r.dept,
        head: r.head,
        column_total: 0,
      }
      ccMap.set(r.cost_centre, cc)
      if (!headMap.has(r.head)) headMap.set(r.head, [])
      headMap.get(r.head)!.push(cc)
    }
  })

  const headers = Array.from(ccMap.values())
  const headGroups: HeadGroup[] = Array.from(headMap.entries()).map(([head, ccs]) => ({ head, cost_centres: ccs }))

  // Pre-calculate fixedRows to get summed amounts per GL
  const fixedRows: FixedRow[] = Array.from(glMap.entries()).map(([gl_code, recs]) => {
    // Sum GL amount across locations/plants. Each GL has one amount per plant.
    const uniqueLocations = new Set<string>()
    let totalGlAmount = 0
    recs.forEach(r => {
      const loc = r.location || 'Default'
      if (!uniqueLocations.has(loc)) {
        uniqueLocations.add(loc)
        totalGlAmount += Number(r.amount) || 0
      }
    })

    return {
      gl_code,
      account_description: recs[0].gl_desc,
      account_group: recs[0].account_group || '',
      amount: totalGlAmount,
    }
  })

  // Calculate column totals (Sum of absolute allocated amounts)
  records.forEach(r => {
    const pct = parseFloat(String(r.percent_variable_of_bases).replace('%', '')) || 0
    const amt = (Number(r.amount) * pct) / 100
    const cc  = ccMap.get(r.cost_centre)
    if (cc) cc.column_total += amt
  })

  const scrollableRows: ScrollableRow[] = Array.from(glMap.entries()).map(([gl_code, recs]) => {
    const cc_amounts: Record<string, number> = {}
    
    // Sum absolute amounts per CC across all plants
    recs.forEach(r => {
      const pct = parseFloat(String(r.percent_variable_of_bases).replace('%', '')) || 0
      const absAmt = (Number(r.amount) * pct) / 100
      cc_amounts[r.cost_centre] = (cc_amounts[r.cost_centre] || 0) + absAmt
    })

    const total = Object.values(cc_amounts).reduce((s, v) => s + v, 0)
    
    // Get the summed GL amount for this specific GL row
    const glAmount = fixedRows.find(f => f.gl_code === gl_code)?.amount || 0
    const diff  = Math.abs(glAmount - total)
    const mappedCostGroup = costGroupByGlCode[String(gl_code || '').trim().toUpperCase()] || recs[0].head || ''

    return {
      allocation_base: recs[0].base || '',
      cost_group: mappedCostGroup,
      cc_amounts,
      adjustment: '',
      total,
      checked: diff < 0.01 ? 'Match' : 'Mismatch',
    }
  })

  return { fixedRows, scrollableRows, headers, headGroups }
}

// ── Save to primary_distribution table (chunked) ─────────────
export const savePrimaryAllocationChunked = async (
  payload: object[],
  cin: string,
  onProgress?: (saved: number, total: number) => void
) => {
  const CHUNK = 500
  const totalChunks = Math.ceil(payload.length / CHUNK)

  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  for (let i = 0; i < totalChunks; i++) {
    const chunk = payload.slice(i * CHUNK, (i + 1) * CHUNK)
    const res = await fetch('/users/save-primary-distribution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cin,
        location: loc,
        period_from: pFrom,
        period_to: pTo,
        financial_reporting: fin,
        records: chunk,
        is_first_chunk: i === 0,
      }),
    })
    if (!res.ok) throw new Error(`Chunk ${i + 1} failed`)
    const done = Math.min((i + 1) * CHUNK, payload.length)
    onProgress?.(done, payload.length)
  }
}

export { fmt }