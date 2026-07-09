// Path: src/services/dashboard.ts

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Fetch plants directly from plants API ─────────────────────
export const fetchPlants = async () => {
  const cin = getCin()
  if (!cin) return []

  // Try company-info first
  const res = await fetch(`/users/company-info/${cin}/`)
  if (!res.ok) return []
  const data = await res.json()

  // Check all possible locations where plants might be
  let plants: { name: string }[] = []

  if (Array.isArray(data.plants)) {
    plants = data.plants
  } else if (data.company && Array.isArray(data.company.plants)) {
    plants = data.company.plants
  } else if (data.general_info && Array.isArray(data.general_info.plants)) {
    plants = data.general_info.plants
  }

  // Agar koi bhi nahi mila toh plants endpoint try karo
  if (plants.length === 0) {
    const res2 = await fetch(`/users/plants/${cin}/`)
    if (res2.ok) {
      const data2 = await res2.json()
      plants = Array.isArray(data2) ? data2 : (data2.plants || data2.data || [])
    }
  }

  return plants
}

// ── Save dashboard selections ─────────────────────────────────
export const saveDashboardSelections = async (selections: {
  location: string
  period_from: string
  period_to: string
  financial_reporting: string
}) => {
  const cin = getCin()
  if (!cin) return { error: 'CIN not found' }

  const res = await fetch('/users/save-dashboard-selections/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cin, ...selections }),
  })
  return res.json()
}

// ── Fetch dashboard selections ────────────────────────────────
export const fetchDashboardSelections = async () => {
  const cin = getCin()
  if (!cin) return null

  const res = await fetch(`/users/get-dashboard-selections/${cin}/`)
  if (!res.ok) return null
  return res.json()
}