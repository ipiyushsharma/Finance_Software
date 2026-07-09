// Path: src/types/utility.ts
// ============================================================

export const UTILITY_TYPES = [
  'Power & Fuel',
  'Boiler Steam',
  'Compressed Air',
  'Gases Consumed/Utilised',
  'WTP',
  'ETP/STP',
] as const

export type UtilityType = typeof UTILITY_TYPES[number] | string

export interface TopInfoRow {
  label: string
  unit:  string
  value: string
}

export interface UtilityRow {
  s_no:       number
  particular: string
  qty:        string
  per_unit:   string
  value:      string
}

export interface TransferRow {
  id:       string
  label:    string
  qty:      string
  per_unit: string
  value:    string
}

export interface TransferSection {
  section_no: 12 | 13 | 14
  title:      string
  rows:       TransferRow[]
}

export interface UtilityData {
  cin:          string
  utility_type: UtilityType
  top_info:     TopInfoRow[]
  rows_data:    {
    rows:   UtilityRow[]
    row_10: UtilityRow
  }
  transfers:    TransferSection[]
  location?:            string
  period_from?:         string
  period_to?:           string
  financial_reporting?: string
}

// ── Naya — custom utility ──────────────────────────────────
export interface CustomUtility {
  name:    string
  topInfo: TopInfoRow[]
}