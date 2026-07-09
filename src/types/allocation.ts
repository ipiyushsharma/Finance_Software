// Path: src/types/allocation.ts
// ============================================================

export type CostCenterHead = 'Cost Pool' | 'Support Center' | 'Utility' | 'Production' | ''

export type AllocationBase =
  | 'Production Cost' | 'Asset Value' | 'Machine Hour'
  | 'Labour Hour' | 'Connected Load' | 'Area Occupied'
  | 'Number of Manpower' | ''

export interface CostCenter {
  id: number
  code: string
  name: string
  head: string
  additional_info: string
  flag: string
}

export interface AllocationRow extends CostCenter {
  base: AllocationBase
}

export interface VariableRow {
  head: string
  code: string
  name: string
  additional_info: string
  variable_of_bases: string
  percent_variable_of_bases: string
  flag: 'Green Flag' | 'Red Flag'
  isParent?: boolean
}

export interface SelectedParent {
  code: string
  name: string
  head: string
  base: AllocationBase
  additional_info: string
}

export interface BasisAllocationRecord {
  id: number
  base_code: string
  base: string
  head: string
  code: string
  name: string
  additional_info: string
  variable_of_bases: string
  percent_variable_of_bases: string
  flag: string
}