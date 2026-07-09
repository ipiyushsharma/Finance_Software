// Path: src/services/utility.ts
// ============================================================

import type { UtilityData } from '../types/utility'

const BASE = '/users'

export const fetchUtility = async (
  cin: string,
  utility_type: string
): Promise<UtilityData | null> => {
  const params = new URLSearchParams({ utility_type })
  const res    = await fetch(`/users/get-utility/${cin}/?${params}`)
  if (!res.ok) throw new Error('Failed to fetch utility data')
  const json = await res.json()
  // Backend returns array directly, take first item if exists
  const data = Array.isArray(json) ? json[0] : json?.data
  return data ?? null
}

export const saveUtility = async (
  payload: UtilityData
): Promise<{ message?: string; error?: string }> => {
  const res = await fetch(`${BASE}/save-utility/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  })
  return res.json()
}