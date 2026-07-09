export type CostGroupWithCostCenterOption = 'create' | 'import' | ''

export interface CostGroupWithCostCenterRow {
  id: string
  cost_center_code: string
  cost_center_name: string
  cost_center_head: string
  cost_center_dept: string
  cost_group: string
  sub_cost_group: string
  flag: 'Green Flag' | 'Red Flag'
  [key: string]: string | boolean | undefined
}
