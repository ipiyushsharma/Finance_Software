// Path: src/types/primaryAllocation.ts
// ============================================================

export type PrimaryOption = 'create' | 'allocate' | 'import' | 'consolidate' | ''

export type AllocationBase =
  | 'Production Cost' | 'Asset Value' | 'Machine Hour'
  | 'Labour Hour' | 'Connected Load' | 'Area Occupied'
  | 'Number of Manpower' | ''

// ── GL Costing (Create + Import) ─────────────────────────────
export interface GLCostingRow {
  id: string
  gl_code: string
  gl_desc: string
  cost_centre: string
  name: string
  amount: string
  head: string
  dept: string
  flag: 'Green Flag' | 'Red Flag'
  isEditing?: boolean
}

// ── Allocate Base (GL Ledger rows) ───────────────────────────
export interface GLLedgerRow {
  gl_code: string
  account_description: string
  amount: number
  base: AllocationBase
  flag: 'Green Flag' | 'Red Flag'
  source_locations?: string
}

// ── Primary Calculation rows ──────────────────────────────────
export interface PrimaryCalcRow {
  head: string
  code: string
  name: string
  dept: string
  variable_of_bases: string
  percent_variable_of_bases: string
  flag: 'Green Flag' | 'Red Flag'
}

// ── Selected GL for calculation ───────────────────────────────
export interface SelectedGL {
  gl_code: string
  gl_desc: string
  amount: number
  base: AllocationBase
}