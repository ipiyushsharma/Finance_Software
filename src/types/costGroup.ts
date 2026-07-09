// Path: src/types/costGroup.ts

export type CostGroupOption = 'create' | 'import' | ''

export interface CostGroupRow {
  id: string
  gl_code: string
  gl_desc: string
  head1: string
  head2: string
  cost_group: string
  sub_cost_group: string
  amount: string
  flag: 'Green Flag' | 'Red Flag'
  isEditing?: boolean
  [key: string]: string | boolean | undefined
}

export interface HeadingHierarchy {
  [head1: string]: {
    [head2: string]: {
      [head3: string]: string[]
    }
  }
}

export interface CostGroupHierarchy {
  [costGroup: string]: string[]
}