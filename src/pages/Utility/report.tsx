// Path: src/pages/Utility/report.tsx
// ============================================================

import React, { useState, useEffect, useCallback } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { UtilitySelector } from './sections/UtilitySelector'
import { UtilityReportView } from './sections/UtilityReportView'
import { fetchUtility } from '../../services/utility'
import type { UtilityType, UtilityData, CustomUtility } from '../../types/utility'
import { UTILITY_TYPES } from '../../types/utility'

const UtilityReport: React.FC = () => {
  const cin = localStorage.getItem('cin') || ''

  const [selectedUtility, setSelectedUtility] = useState<UtilityType>('Power & Fuel')
  const [customUtilities, setCustomUtilities] = useState<CustomUtility[]>([])
  const [reportData,      setReportData]      = useState<UtilityData | null>(null)
  const [companyInfo,     setCompanyInfo]     = useState({
    name: '', address: '', cin: '',
    period_from: '', period_to: '', financial_year: '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // ── Company + Dashboard info fetch ────────────────────────
  useEffect(() => {
    fetch(`/users/get-dashboard-selections-with-company/${cin}/`)
      .then(r => r.json())
      .then(d => {
        const c = d.company_info || {}
        const s = d.dashboard_selections || {}
        setCompanyInfo({
          name:         c.name         || '',
          address:      c.address      || '',
          cin:          c.cin          || cin,
          period_from:  s.period_from  || '',
          period_to:    s.period_to    || '',
          financial_year: s.period_from
            ? `${s.period_from} to ${s.period_to}`
            : '',
        })
      })
      .catch(() => {})
  }, [cin])

  // ── Saved custom utilities fetch ───────────────────────────
  useEffect(() => {
    fetch(`/users/get-utility-types/${cin}/`)
      .then(r => r.json())
      .then(d => {
        const allTypes   = d.types || []
        const fixedTypes = UTILITY_TYPES as readonly string[]
        const custom     = allTypes
          .filter((t: string) => !fixedTypes.includes(t))
          .map((t: string) => ({ name: t, topInfo: [] }))
        setCustomUtilities(custom)
      })
      .catch(() => {})
  }, [cin])

  // ── Report data fetch ──────────────────────────────────────
  const loadReport = useCallback(async () => {
    setLoading(true)
    setError('')
    setReportData(null)
    try {
      const data = await fetchUtility(cin, selectedUtility)
      if (data) {
        setReportData(data)
      } else {
        setError('No data found for this utility. Please fill data first.')
      }
    } catch {
      setError('Failed to load report data.')
    } finally {
      setLoading(false)
    }
  }, [cin, selectedUtility])

  useEffect(() => {
    loadReport()
  }, [loadReport])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <DashboardInfoBar />

      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Utility Report
        </h1>

        {/* Utility Selector — reuse */}
        <UtilitySelector
          selected={selectedUtility}
          customUtilities={customUtilities}
          showAddModal={false}
          onSelect={setSelectedUtility}
          onOpenModal={() => {}}
          onCloseModal={() => {}}
          onCreateUtility={() => {}}
        />

        {/* Report View */}
        {loading && (
          <div className="text-center text-gray-400 py-10">Loading...</div>
        )}

        {error && !loading && (
          <div className="text-center text-red-500 py-10">{error}</div>
        )}

        {reportData && !loading && (
          <UtilityReportView
            data={reportData}
            companyInfo={companyInfo}
          />
        )}
      </div>
    </div>
  )
}

export default UtilityReport