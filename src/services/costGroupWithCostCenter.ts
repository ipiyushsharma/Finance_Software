import type { CostGroupWithCostCenterRow } from '../types/costGroupWithCostCenter'

const getCin = () => {
  try {
    return localStorage.getItem('cin') || ''
  } catch {
    return ''
  }
}

export const fetchCostGroupWithCostCenters = async () => {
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

  const res = await fetch(`/users/get-cost-group-with-cost-center/${cin}/?${params}`)
  if (!res.ok) return { rows: [], extra_columns: [] }
  return res.json()
}

export const saveCostGroupWithCostCenter = async (
  rows: CostGroupWithCostCenterRow[],
  extraColumns: string[] = []
) => {
  const cin = getCin()
  const loc = localStorage.getItem('selectedLocation') || ''
  const pFrom = localStorage.getItem('selectedPeriodFrom') || ''
  const pTo = localStorage.getItem('selectedPeriodTo') || ''
  const fin = localStorage.getItem('selectedFinancialReporting') || ''

  const res = await fetch('/users/save-cost-group-with-cost-center/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      location: loc,
      period_from: pFrom,
      period_to: pTo,
      financial_reporting: fin,
      extra_columns: extraColumns.map((header, idx) => ({
        header,
        key: `extra_${idx + 1}`,
      })),
      data: rows.map((r) => ({
        cost_center_code: r.cost_center_code,
        cost_center_name: r.cost_center_name,
        cost_center_head: r.cost_center_head,
        cost_center_dept: r.cost_center_dept,
        cost_group: r.cost_group,
        sub_cost_group: r.sub_cost_group,
        flag: r.flag,
        ...extraColumns.reduce<Record<string, string>>((acc, _header, idx) => {
          const key = `extra_${idx + 1}`
          acc[key] = String(r[key] ?? '')
          return acc
        }, {}),
      })),
    }),
  })
  return res.json()
}

export const parseCostGroupWithCostCenterCSV = (
  csv: string
): { rows: CostGroupWithCostCenterRow[]; extraColumns: string[] } => {
  const lines = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const rows: CostGroupWithCostCenterRow[] = []

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim())
        current = ''
      } else {
        current += ch
      }
    }
    result.push(current.trim())
    return result
  }

  const headerCells = lines[0] ? parseCSVLine(lines[0]).map((h) => h.replace(/"/g, '').trim()) : []
  const extraColumns = headerCells.slice(6).filter(Boolean)

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const cells = parseCSVLine(line)
    const cost_center_code = cells[0]?.replace(/"/g, '').trim() || ''
    const cost_center_name = cells[1]?.replace(/"/g, '').trim() || ''
    const cost_center_head = cells[2]?.replace(/"/g, '').trim() || ''
    const cost_center_dept = cells[3]?.replace(/"/g, '').trim() || ''
    const cost_group = cells[4]?.replace(/"/g, '').trim() || ''
    const sub_cost_group = cells[5]?.replace(/"/g, '').trim() || ''

    const dynamicCols: Record<string, string> = {}
    extraColumns.forEach((_, idx) => {
      dynamicCols[`extra_${idx + 1}`] = cells[6 + idx]?.replace(/"/g, '').trim() || ''
    })

    if (cost_center_code || cost_center_name || cost_group) {
      const flag =
        cost_center_code && cost_center_name && cost_center_head && cost_center_dept && cost_group
          ? 'Green Flag'
          : 'Red Flag'
      rows.push({
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
        cost_center_code,
        cost_center_name,
        cost_center_head,
        cost_center_dept,
        cost_group,
        sub_cost_group,
        flag,
        ...dynamicCols,
      })
    }
  }

  return { rows, extraColumns }
}

export const exportCostGroupWithCostCenterCSV = (
  rows: CostGroupWithCostCenterRow[],
  extraColumns: string[]
) => {
  const headers = [
    'Cost Center Code',
    'Cost Center Name',
    'Cost Center Head',
    'Cost Center Dept',
    'Cost Group',
    'Sub Cost Group',
    ...extraColumns,
  ]
  const csvRows = [
    headers.join(','),
    ...rows.map((r) =>
      [
        `"${r.cost_center_code}"`,
        `"${r.cost_center_name}"`,
        `"${r.cost_center_head}"`,
        `"${r.cost_center_dept}"`,
        `"${r.cost_group}"`,
        `"${r.sub_cost_group}"`,
        ...extraColumns.map((_col, idx) => `"${String(r[`extra_${idx + 1}`] ?? '')}"`),
      ].join(',')
    ),
  ]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csvRows.join('\n')], { type: 'text/csv' }))
  a.download = 'cost_group_with_cost_center_entries.csv'
  a.click()
}
