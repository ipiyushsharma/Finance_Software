// Path: src/types/dashboard.ts

export interface DashboardSelections {
  cin: string
  location: string
  period_from: string | null
  period_to: string | null
  financial_reporting: 'Standalone' | 'Consolidated' | 'Cumulative' | ''
}

export interface Plant {
  name: string
  code?: string
}