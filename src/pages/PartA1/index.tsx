// Path: src/pages/PartA1/index.tsx

import React, { useState, useEffect } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartA1, getPartA1 } from '../../services/reports'
import type { PartA1Data } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'

const TOGGLE = (val: 'Yes' | 'No' | '', v: 'Yes' | 'No') =>
  val === v ? '' : v

const RoundingOptions = ['Actual', 'Thousands', 'Lakhs', 'Millions'] as const

const PartA1: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [form, setForm] = useState<PartA1Data>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    corporate_identity_number: '', company_address: '', corporate_office_address: '', email_address: '',
    reporting_financial_year_begin: '', reporting_financial_year_end: '',
    previous_financial_year_begin: '', previous_financial_year_end: '',
    rounding_level: '', indian_accounting_standards: '', number_of_cost_auditors: '',
    board_meeting_date: '', report_has_qualifications: '', consolidated_qualifications: '',
    consolidated_observations: '', related_party_transactions: '',
    firm_of_cost_auditor: '', cost_accountants: '', firm_reg_no: '', partner_signing_report: '',
    company_secretary_name: '', company_secretary_membership: '', director_name: '', director_din: '',
  })

  // Load saved data
  useEffect(() => {
    getPartA1().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  // Sync base fields into form
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({
        ...prev,
        company_name: base.company_name,
        director_name: base.director_name,
        director_din: base.din_number,
      }))
    }
  }, [loading, base])

  const set = (field: keyof PartA1Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await savePartA1({ ...form, ...base })
      if (data.message) { setMsg('✅ Saved successfully!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const inputCls = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
  const labelCls = "text-sm font-medium text-gray-600"
  const toggleCls = (active: boolean) =>
    `px-5 py-2 text-sm font-semibold rounded-lg border-2 transition-colors
    ${active ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-blue-400'}`

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} />
      <DashboardInfoBar />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - A1</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            Company Information
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Form fields */}
          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mt-4">

            <label className={labelCls}>Name of Company</label>
            <input value={form.company_name} onChange={e => set('company_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>Name of Unit/Plant</label>
            <input value={form.unit_name} onChange={e => set('unit_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>Address of Unit/Plant</label>
            <input value={form.unit_address} onChange={e => set('unit_address', e.target.value)} className={inputCls} />

            <label className={labelCls}>Year of Company</label>
            <input type="number" value={form.year_of_company} onChange={e => set('year_of_company', e.target.value)} className={inputCls} />

            <label className={labelCls}>Financial Year</label>
            <div className="flex gap-3">
              <input type="date" value={form.financial_year_from} onChange={e => set('financial_year_from', e.target.value)} className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
              <span className="self-center">-</span>
              <input type="date" value={form.financial_year_to} onChange={e => set('financial_year_to', e.target.value)} className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>

            <label className={labelCls}>Period of Reporting</label>
            <div className="flex gap-3">
              <input type="date" value={form.reporting_period_from} onChange={e => set('reporting_period_from', e.target.value)} className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
              <span className="self-center">-</span>
              <input type="date" value={form.reporting_period_to} onChange={e => set('reporting_period_to', e.target.value)} className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
          </div>

          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5 mt-6">
            General Information
          </h2>

          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center">

            <label className={labelCls}>1. Corporate identity number or foreign company registration number</label>
            <input value={form.corporate_identity_number} onChange={e => set('corporate_identity_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>2. Name of company</label>
            <input value={form.company_name} onChange={e => set('company_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>3. Address of registered office or of principal place of business in India of company</label>
            <input value={form.company_address} onChange={e => set('company_address', e.target.value)} className={inputCls} />

            <label className={labelCls}>4. Address of corporate office of company</label>
            <input value={form.corporate_office_address} onChange={e => set('corporate_office_address', e.target.value)} className={inputCls} />

            <label className={labelCls}>5. Email address of company</label>
            <input type="email" value={form.email_address} onChange={e => set('email_address', e.target.value)} className={inputCls} />

            <label className={labelCls}>6. Date of beginning of reporting Financial Year</label>
            <input type="date" value={form.reporting_financial_year_begin} onChange={e => set('reporting_financial_year_begin', e.target.value)} className={inputCls} />

            <label className={labelCls}>7. Date of end of reporting Financial Year</label>
            <input type="date" value={form.reporting_financial_year_end} onChange={e => set('reporting_financial_year_end', e.target.value)} className={inputCls} />

            <label className={labelCls}>8. Date of beginning of previous financial year</label>
            <input type="date" value={form.previous_financial_year_begin} onChange={e => set('previous_financial_year_begin', e.target.value)} className={inputCls} />

            <label className={labelCls}>9. Date of end of previous financial year</label>
            <input type="date" value={form.previous_financial_year_end} onChange={e => set('previous_financial_year_end', e.target.value)} className={inputCls} />

            <label className={labelCls}>10. Level of rounding used in cost statements (in INR)</label>
            <select value={form.rounding_level} onChange={e => set('rounding_level', e.target.value)} className={inputCls}>
              <option value="">Select Level</option>
              {RoundingOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>

            <label className={labelCls}>11. Whether Indian Accounting Standards are applicable</label>
            <div className="flex gap-3">
              {(['Yes', 'No'] as const).map(v => (
                <button key={v} onClick={() => set('indian_accounting_standards', TOGGLE(form.indian_accounting_standards, v))}
                  className={toggleCls(form.indian_accounting_standards === v)}>{v}</button>
              ))}
            </div>

            <label className={labelCls}>12. Number of cost auditors</label>
            <input type="number" value={form.number_of_cost_auditors} onChange={e => set('number_of_cost_auditors', e.target.value)} className={inputCls} />

            <label className={labelCls}>13. Date of board meeting approving annexure</label>
            <input type="date" value={form.board_meeting_date} onChange={e => set('board_meeting_date', e.target.value)} className={inputCls} />

            <label className={labelCls}>14. Whether report has qualifications</label>
            <div className="flex gap-3">
              {(['Yes', 'No'] as const).map(v => (
                <button key={v} onClick={() => set('report_has_qualifications', TOGGLE(form.report_has_qualifications, v))}
                  className={toggleCls(form.report_has_qualifications === v)}>{v}</button>
              ))}
            </div>

            <label className={labelCls}>15. Consolidated qualifications</label>
            <textarea value={form.consolidated_qualifications} onChange={e => set('consolidated_qualifications', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>16. Consolidated observations</label>
            <textarea value={form.consolidated_observations} onChange={e => set('consolidated_observations', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>17. Related party transactions</label>
            <div className="flex gap-3">
              {(['Yes', 'No'] as const).map(v => (
                <button key={v} onClick={() => set('related_party_transactions', TOGGLE(form.related_party_transactions, v))}
                  className={toggleCls(form.related_party_transactions === v)}>{v}</button>
              ))}
            </div>
          </div>

          {/* Signature */}
          <SignatureSection
            base={{ ...base, director_name: form.director_name, din_number: form.director_din }}
            onUpdate={(field, val) => {
              updateBase(field, val)
              if (['director_name','din_number'].includes(field))
                set(field as keyof PartA1Data, val)
            }}
            onEdit={() => {}}
            onSave={handleSave}
            saving={saving}
          />
        </div>
      </div>
    </div>
  )
}

export default PartA1