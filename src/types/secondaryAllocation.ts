// Path: src/types/secondaryAllocation.ts

export type AllocationBase =
  | 'Production Cost'
  | 'Asset Value'
  | 'Machine Hour'
  | 'Labour Hour'
  | 'Connected Load'
  | 'Area Occupied'
  | 'Number of Manpower'
  | ''

// ── Cost center row shown in Secondary Allocation table ───────
export interface SecondaryCostCenterRow {
  head: string
  code: string
  name: string
  dept: string
  amount: number
  base: AllocationBase
  flag: 'Green Flag' | 'Red Flag'
}

// ── Saved parent (already has secondary calculation done) ─────
export interface SavedSecondaryParent {
  code: string
  name: string
  base: string
  flag: 'Green Flag' | 'Red Flag'
}

// ── Row in Secondary Calculation table ───────────────────────
export interface SecondaryCalcRow {
  head: string
  code: string
  name: string
  dept: string
  variable_of_bases: string
  percent_variable_of_bases: string
  flag: 'Green Flag' | 'Red Flag'
}

// ── Selected parent passed from Secondary Allocation → Calculation ──
export interface SelectedParentAllocation {
  head: string
  code: string
  name: string
  base: AllocationBase
  amount: number
  isEdit: boolean
}