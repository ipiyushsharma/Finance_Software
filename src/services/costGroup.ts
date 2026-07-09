// Path: src/services/costGroup.ts

import type { CostGroupRow } from '../types/costGroup'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Save Cost Group ────────────────────────────────────────────
export const saveCostGroup = async (rows: CostGroupRow[], extraAmountCols: string[] = []) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch('/users/save-cost-group', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
      extra_amount_columns: extraAmountCols.map((header, idx) => ({
        header,
        key: `amount_${idx + 2}`,
      })),
      data: rows.map(r => ({
        gl_code:        r.gl_code,
        gl_desc:        r.gl_desc,
        head1:          r.head1,
        head2:          r.head2,
        cost_group:     r.cost_group,
        sub_cost_group: r.sub_cost_group,
        amount:         r.amount,
        ...extraAmountCols.reduce<Record<string, string>>((acc, _header, idx) => {
          const key = `amount_${idx + 2}`
          acc[key] = String(r[key] ?? '')
          return acc
        }, {}),
      })),
    }),
  })
  return res.json()
}

// ── Fetch Cost Groups ──────────────────────────────────────────
export const fetchCostGroups = async () => {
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

  const res = await fetch(`/users/get-cost-group/${cin}/?${params}`)
  if (!res.ok) return []
  return res.json()
}

// ── Fetch GL Ledger Mapping ─────────────────────────────────────
export const fetchGLLedgerMapping = async () => {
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

  const res = await fetch(`/users/get-gl-ledger-mapping/${cin}/?${params}`)
  if (!res.ok) return []
  return res.json()
}

// ── Parse CSV ──────────────────────────────────────────────────
export const parseCostGroupCSV = (csv: string): { rows: CostGroupRow[]; extraAmountCols: string[] } => {
  const lines = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const rows: CostGroupRow[] = []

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

  const headerCells = lines[0] ? parseCSVLine(lines[0]).map(h => h.replace(/"/g, '').trim()) : []
  const extraAmountCols = headerCells.slice(7).filter(Boolean)

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const cells = parseCSVLine(line)
    const gl_code        = cells[0]?.replace(/"/g, '').trim() || ''
    const gl_desc        = cells[1]?.replace(/"/g, '').trim() || ''
    const head1          = cells[2]?.replace(/"/g, '').trim() || ''
    const head2          = cells[3]?.replace(/"/g, '').trim() || ''
    const cost_group     = cells[4]?.replace(/"/g, '').trim() || ''
    const sub_cost_group = cells[5]?.replace(/"/g, '').trim() || ''
    const amount         = cells[6]?.replace(/"/g, '').replace(/,/g, '').trim() || ''
    const dynamicAmounts: Record<string, string> = {}
    extraAmountCols.forEach((_, idx) => {
      dynamicAmounts[`amount_${idx + 2}`] = cells[7 + idx]?.replace(/"/g, '').replace(/,/g, '').trim() || ''
    })

    if (gl_code || gl_desc) {
      const flag = (gl_code && gl_desc && head1 && head2 && cost_group)
        ? 'Green Flag' : 'Red Flag'
      rows.push({
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
        gl_code, gl_desc, head1, head2, cost_group, sub_cost_group, amount, flag,
        ...dynamicAmounts,
      })
    }
  }
  return { rows, extraAmountCols }
}

// ── Export CSV ─────────────────────────────────────────────────
export const exportCostGroupCSV = (rows: CostGroupRow[]) => {
  const dynamicKeys = Object.keys(rows[0] || {})
    .filter(k => /^amount_\d+$/.test(k))
    .sort((a, b) => Number(a.split('_')[1]) - Number(b.split('_')[1]))
  const dynamicHeaders = dynamicKeys.map((k, idx) => `Amount${idx + 1}`)
  const headers = ['GL Code', 'GL Description', 'Head 1', 'Head 2', 'Cost Group', 'Sub Cost Group', 'Amount', ...dynamicHeaders]
  const csvRows = [
    headers.join(','),
    ...rows.map(r => [
      `"${r.gl_code}"`, `"${r.gl_desc}"`, `"${r.head1}"`, `"${r.head2}"`,
      `"${r.cost_group}"`, `"${r.sub_cost_group}"`, `"${r.amount}"`,
      ...dynamicKeys.map(key => `"${String(r[key] ?? '')}"`),
    ].join(',')),
  ]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csvRows.join('\n')], { type: 'text/csv' }))
  a.download = 'cost_group_entries.csv'
  a.click()
}