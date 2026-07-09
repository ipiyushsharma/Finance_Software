// Path: src/types/primaryAllocationView.ts
// ============================================================

export interface FixedRow {
  gl_code: string
  account_description: string
  account_group: string
  amount: number
  originalIndex?: number
}

export interface CCHeader {
  code: string
  name: string
  dept: string
  head: string
  column_total: number
}

export interface HeadGroup {
  head: string
  cost_centres: CCHeader[]
}

export interface ScrollableRow {
  allocation_base: string
  cost_group: string
  cc_amounts: Record<string, number>   // key = cc_code
  adjustment: string
  total: number
  checked: 'Match' | 'Mismatch' | ''
  originalIndex?: number
}

export interface PrimaryAllocationViewRow {
  fixed: FixedRow
  scrollable: ScrollableRow
}

export type DataSource = 'gl_costing' | 'primary_allocation'