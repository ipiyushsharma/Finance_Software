type CostSegmentRow = {
  costGroup: string
  primaryAmount: number
  secondaryAmount: number
  otherAmount: number
  totalAmount: number
}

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

export const fetchCostSummary = async (): Promise<CostSegmentRow[]> => {
  const cin = getCin()
  const ctx = getCtx()

  const params = new URLSearchParams(ctx)
  const res = await fetch(`/users/get-cost-summary/${cin}/?${params}`)

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data?.error || data?.message || 'Failed to fetch cost summary')
  }

  const json = await res.json()
  return Array.isArray(json?.data) ? json.data : []
}

export const saveCostSummary = async (rows: CostSegmentRow[]) => {
  const cin = getCin()
  const ctx = getCtx()

  const res = await fetch('/users/save-cost-summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cin,
      ...ctx,
      rows,
    }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || data?.message || 'Failed to save cost summary')
  }
  return data
}

