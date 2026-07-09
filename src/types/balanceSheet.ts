// Path: src/types/balanceSheet.ts
// ============================================================

export interface BSFormData {
  company_name: string
  consolidate: string
  plant: string
  plantAddress: string
  financialYearFrom: string
  financialYearTo: string
  periodFrom: string
  periodTo: string
  flag: 'GREEN' | 'RED' | ''
}

export interface BSRow {
  label: string
  noteNo: string | number
  prevKey?: string
  currKey?: string
  isHeader?: boolean        // colspan 4 header row
  isSubHeader?: boolean     // italic/normal sub-header
  isBold?: boolean          // bold total rows
  prevValue: string
  currValue: string
}

export interface BSData {
  [key: string]: number | string
}