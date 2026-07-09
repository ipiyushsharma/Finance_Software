// Path: src/types/costCenter.ts
// ============================================================

export type CostCenterHead = 'Production' | 'Utility' | 'Support Center' | 'Cost Pool' | ''

export interface CostCenter {
  id: string           // local UUID (not DB id)
  code: string
  name: string
  head: CostCenterHead
  additionalInfo: string
  flag: 'Green Flag' | 'Red Flag'
  isEditing?: boolean
}

export type ViewMode = 'option' | 'create' | 'import'

export interface DashboardSelections {
  location: string
  period: string
  financial: string
}