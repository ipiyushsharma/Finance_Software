import type { ReportBase } from '../types/reports'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Fetch common base data for all reports ────────────────────
export const fetchReportBase = async (): Promise<ReportBase> => {
  const cin = getCin()
  const empty: ReportBase = {
    company_name: '', cin, period_from: '', period_to: '',
    cost_auditor_name: '', membership_number: '', director_name: '', din_number: '',
  }
  if (!cin) return empty

  try {
    const [companyRes, dashRes] = await Promise.all([
      fetch(`/users/company-info/${cin}/`),
      fetch(`/users/get-dashboard-selections/${cin}/`),
    ])

    const company = companyRes.ok ? await companyRes.json() : {}
    const dash    = dashRes.ok    ? await dashRes.json()    : {}

    const plant = company.plants?.[0] || {}
    const director = company.directors?.[0] || {}

    return {
      company_name:      company.name || '',
      cin:               company.cin  || cin,
      period_from:       dash.period_from || '',
      period_to:         dash.period_to   || '',
      cost_auditor_name: plant.cost_auditor_signing_partner || '',
      membership_number: plant.cost_auditor_membership      || '',
      director_name:     director.name   || '',
      din_number:        director.din_no || '',
    }
  } catch {
    return empty
  }
}

// ── Save / Get helpers ────────────────────────────────────────
const post = async (url: string, body: object) => {
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, cin: getCin() }),
  })
  return res.json()
}

const get = async (url: string) => {
  const res = await fetch(url)
  return res.ok ? res.json() : null
}

export const saveAnnexureA2  = (data: object) => post('/users/save-annexure-a2/', data)
export const getAnnexureA2   = () => get(`/users/get-annexure-a2/${getCin()}/`)
export const saveAnnexureD1  = (data: object) => post('/users/save-annexure-d1/', data)
export const getAnnexureD1   = () => get(`/users/get-annexure-d1/${getCin()}/`)
export const saveAnnexureD2  = (data: object) => post('/users/save-annexure-d2/', data)
export const getAnnexureD2   = () => get(`/users/get-annexure-d2/${getCin()}/`)
export const saveAnnexureD3  = (data: object) => post('/users/save-annexure-d3/', data)
export const getAnnexureD3   = () => get(`/users/get-annexure-d3/${getCin()}/`)
export const saveAnnexureD4  = (data: object) => post('/users/save-annexure-d4/', data)
export const getAnnexureD4   = () => get(`/users/get-annexure-d4/${getCin()}/`)
export const saveAnnexureD5  = (data: object) => post('/users/save-annexure-d5/', data)
export const getAnnexureD5   = () => get(`/users/get-annexure-d5/${getCin()}/`)
export const saveGSTOutput   = (data: object) => post('/users/save-gst-output/', data)
export const getGSTOutput    = () => get(`/users/get-gst-output/${getCin()}/`)
export const savePartA1      = (data: object) => post('/users/save-part-a1/', data)
export const getPartA1       = () => get(`/users/get-part-a1/${getCin()}/`)
export const savePartA2      = (data: object) => post('/users/save-part-a2/', data)
export const getPartA2       = () => get(`/users/get-part-a2/${getCin()}/`)
export const savePartA3      = (data: object) => post('/users/save-part-a3/', data)
export const getPartA3       = () => get(`/users/get-part-a3/${getCin()}/`)
export const savePartA4      = (data: object) => post('/users/save-part-a4/', data)
export const getPartA4       = () => get(`/users/get-part-a4/${getCin()}/`)

export const savePartB1      = (data: object) => post('/users/save-part-b1/', data)
export const getPartB1 = (filters?: { location?: string; period_from?: string; period_to?: string; financial_reporting?: string; item_code?: string }) => {
  const params = new URLSearchParams()
  if (filters?.location)            params.set('location', filters.location)
  if (filters?.period_from)         params.set('period_from', filters.period_from)
  if (filters?.period_to)           params.set('period_to', filters.period_to)
  if (filters?.financial_reporting) params.set('financial_reporting', filters.financial_reporting)
  if (filters?.item_code)           params.set('item_code', filters.item_code)
  const qs = params.toString() ? `?${params.toString()}` : ''
  return get(`/users/get-part-b1/${getCin()}/${qs}`)
}

export const saveCostB1      = (data: object) => post('/users/save-cost-b1/', data)
export const getCostB1 = (filters?: { location?: string; period_from?: string; period_to?: string; financial_reporting?: string; item_code?: string }) => {
  const params = new URLSearchParams()
  if (filters?.location)            params.set('location', filters.location)
  if (filters?.period_from)         params.set('period_from', filters.period_from)
  if (filters?.period_to)           params.set('period_to', filters.period_to)
  if (filters?.financial_reporting) params.set('financial_reporting', filters.financial_reporting)
  if (filters?.item_code)           params.set('item_code', filters.item_code)
  const qs = params.toString() ? `?${params.toString()}` : ''
  return get(`/users/get-cost-b1/${getCin()}/${qs}`)
}

export const saveCostB2      = (data: object) => post('/users/save-cost-b2/', data)
export const getCostB2 = (filters?: { location?: string; period_from?: string; period_to?: string; financial_reporting?: string; item_code?: string }) => {
  const params = new URLSearchParams()
  if (filters?.location)            params.set('location', filters.location)
  if (filters?.period_from)         params.set('period_from', filters.period_from)
  if (filters?.period_to)           params.set('period_to', filters.period_to)
  if (filters?.financial_reporting) params.set('financial_reporting', filters.financial_reporting)
  if (filters?.item_code)           params.set('item_code', filters.item_code)
  const qs = params.toString() ? `?${params.toString()}` : ''
  return get(`/users/get-cost-b2/${getCin()}/${qs}`)
}

export const savePartB2      = (data: object) => post('/users/save-part-b2/', data)
export const getPartB2       = () => get(`/users/get-part-b2/${getCin()}/`)
export const savePartB2A     = (data: object) => post('/users/save-part-b2a/', data)
export const getPartB2A      = () => get(`/users/get-part-b2a/${getCin()}/`)
export const savePartB2B     = (data: object) => post('/users/save-part-b2b/', data)
export const getPartB2B      = () => get(`/users/get-part-b2b/${getCin()}/`)
export const savePartB2C     = (data: object) => post('/users/save-part-b2c/', data)
export const getPartB2C      = () => get(`/users/get-part-b2c/${getCin()}/`)
export const savePartD1      = (data: object) => post('/users/save-part-d1/', data)
export const getPartD1       = () => get(`/users/get-part-d1/${getCin()}/`)
export const savePartD2      = (data: object) => post('/users/save-part-d2/', data)
export const getPartD2       = () => get(`/users/get-part-d2/${getCin()}/`)
export const savePartD3      = (data: object) => post('/users/save-part-d3/', data)
export const getPartD3       = () => get(`/users/get-part-d3/${getCin()}/`)
export const savePartD4      = (data: object) => post('/users/save-part-d4/', data)
export const getPartD4       = () => get(`/users/get-part-d4/${getCin()}/`)
export const savePartD5      = (data: object) => post('/users/save-part-d5/', data)
export const getPartD5       = () => get(`/users/get-part-d5/${getCin()}/`)
export const savePartD6      = (data: object) => post('/users/save-part-d6/', data)
export const getPartD6       = () => get(`/users/get-part-d6/${getCin()}/`)
