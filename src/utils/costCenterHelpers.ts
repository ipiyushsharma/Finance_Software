// Path: src/utils/costCenterHelpers.ts
// ============================================================

import type { CostCenter } from '../types/costCenter'

const genId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)

export const createEmptyCostCenter = (): CostCenter => ({
  id: genId(),
  code: '',
  name: '',
  head: '',
  additionalInfo: '',
  flag: 'Red Flag',
})

export const computeFlag = (cc: Pick<CostCenter, 'code' | 'name' | 'head'>): 'Green Flag' | 'Red Flag' =>
  cc.code && cc.name && cc.head ? 'Green Flag' : 'Red Flag'

export const parseCSVToCostCenters = (csv: string): { data: CostCenter[]; error: string | null; duplicates: string[] } => {
  const lines = csv.split('\n').filter(l => l.trim())
  const data: CostCenter[] = []
  const codes = new Set<string>()
  const duplicates: string[] = []

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''))
    if (cells.length < 3) continue

    const code = cells[0]?.trim() || ''
    const name = cells[1]?.trim() || ''
    const head = (cells[2]?.trim() || '') as CostCenter['head']
    const additionalInfo = cells[3]?.trim() || ''

    if (!code) continue

    if (codes.has(code)) {
      duplicates.push(code)
    } else {
      codes.add(code)
      data.push({
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
        code, name, head, additionalInfo,
        flag: computeFlag({ code, name, head }),
      })
    }
  }

  if (duplicates.length > 0) {
    return { data: [], error: null, duplicates }
  }

  return { data, error: null, duplicates: [] }
}

export const exportCostCentersToCSV = (costCenters: CostCenter[]) => {
  const rows = [
    ['Cost Center Code', 'Cost Center Name', 'Cost Center Head', 'Department'],
    ...costCenters.map(cc => [`"${cc.code}"`, `"${cc.name}"`, `"${cc.head}"`, `"${cc.additionalInfo}"`]),
  ]
  const csv = rows.map(r => r.join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = 'cost_centers.csv'
  a.click()
}