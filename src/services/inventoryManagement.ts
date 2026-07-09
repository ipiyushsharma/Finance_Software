const getCin = () => {
  try {
    return localStorage.getItem('cin') || ''
  } catch {
    return ''
  }
}

const getCtx = () => {
  return {
    location: localStorage.getItem('selectedLocation') || '',
    period_from: localStorage.getItem('selectedPeriodFrom') || '',
    period_to: localStorage.getItem('selectedPeriodTo') || '',
    financial_reporting: localStorage.getItem('selectedFinancialReporting') || '',
  }
}

const normalizeRow = (row: { id: string; values: Record<string, string> }) => {
  return Object.entries(row.values).reduce<Record<string, string>>((acc, [key, value]) => {
    const normalizedKey = key === 'srNo' ? 'sr_no' : key
    acc[normalizedKey] = String(value ?? '')
    return acc
  }, {})
}

export const saveInventoryManagement = async (rows: Array<{ id: string; values: Record<string, string> }>) => {
  const cin = getCin()
  if (!cin) {
    throw new Error('CIN is not set')
  }

  const ctx = getCtx()
  const payloadRows = rows.map(normalizeRow)

  const res = await fetch('/users/save-inventory-management', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cin, ...ctx, rows: payloadRows }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || data?.message || 'Failed to save inventory management data')
  }
  return data
}

export const getInventoryManagement = async () => {
  const cin = getCin()
  if (!cin) return []

  const ctx = getCtx()
  const params = new URLSearchParams()
  if (ctx.location) params.set('location', ctx.location)
  if (ctx.period_from) params.set('period_from', ctx.period_from)
  if (ctx.period_to) params.set('period_to', ctx.period_to)
  if (ctx.financial_reporting) params.set('financial_reporting', ctx.financial_reporting)

  const query = params.toString() ? `?${params.toString()}` : ''
  const res = await fetch(`/users/get-inventory-management/${cin}${query}`)
  if (!res.ok) return []

  const data = await res.json().catch(() => ({}))
  if (!data?.data || !Array.isArray(data.data)) return []

  return data.data
}
