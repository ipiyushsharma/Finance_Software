// Path: src/types/glLedger.ts
// ============================================================

export interface GLRow {
  glCode: string
  glDescription: string
  head1: string
  head2: string
  head3: string
  head4: string
  head5: string
  amount: string
  amount1: string
}

export interface DashboardInfo {
  location: string
  periodFrom: string
  periodTo: string
  financial: string
}

export type HeadLevel = 'head1' | 'head2' | 'head3' | 'head4' | 'head5'

export interface HeadingHierarchy {
  [head1: string]: {
    [head2: string]: {
      [head3: string]: string[]
    }
  }
}