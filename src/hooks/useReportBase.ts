// Path: src/hooks/useReportBase.ts
// Shared hook — saari report screens use karein

import { useState, useEffect } from 'react'
import type { ReportBase } from '../types/reports'
import { fetchReportBase } from '../services/reports'

export const useReportBase = () => {
  const [base,    setBase]    = useState<ReportBase>({
    company_name: '', cin: '', period_from: '', period_to: '',
    cost_auditor_name: '', membership_number: '', director_name: '', din_number: '',
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReportBase().then(data => {
      setBase(data)
      setLoading(false)
    })
  }, [])

  const updateBase = (field: keyof ReportBase, value: string) => {
    setBase(prev => ({ ...prev, [field]: value }))
  }

  return { base, updateBase, loading }
}