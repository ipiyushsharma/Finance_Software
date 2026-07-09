// Path: src/types/pnl.ts
// ============================================================

export interface PNLFormData {
  company_name: string
  consolidate: string
  plant: string
  plantAddress: string
  financialYearFrom: string
  financialYearTo: string
  periodFrom: string
  periodTo: string
  remarks: string
}

export interface PNLRow {
  noteNo: string | number
  label: string
  isHeader?: boolean   // colspan 4
  isBold?: boolean
  rowKey?: string      // unique key for value lookup
}

export interface PNLValues {
  [key: string]: string
}