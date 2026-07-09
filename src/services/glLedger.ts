// Path: src/services/glLedger.ts
// ============================================================

// GET dashboard selections
export const fetchDashboardSelections = async (cin: string) => {
  const res = await fetch(`/api/get-dashboard-selections/${cin}/`)
  if (!res.ok) throw new Error('Not found')
  return res.json()
}

// POST save ledger mapping
export const saveLedgerMapping = async (data: {
  items: object[]
  location: string
  period_from?: string | null
  period_to?: string | null
  financial_reporting: string
}) => {
  const csrf = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
  const res = await fetch('/api/save-ledger-mapping/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf },
    body: JSON.stringify(data),
  })
  return res.json()
}

// GET ledger list
export const fetchLedgerList = async () => {
  const res = await fetch('/api/get-ledger-mapping-list/')
  return res.json()
}