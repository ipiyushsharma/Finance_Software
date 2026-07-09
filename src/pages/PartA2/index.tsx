// Path: src/pages/PartA2/index.tsx

import React, { useState, useEffect } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartA2, getPartA2 } from '../../services/reports'
import type { PartA2Data } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'

const TOGGLE = (val: 'Yes' | 'No' | '', v: 'Yes' | 'No') =>
  val === v ? '' : v

const PartA2: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [form, setForm] = useState<PartA2Data>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    is_lead_auditor: '', auditor_category: '', firm_registration_number: '', cost_auditor_name: '',
    pan_number: '', address: '', email: '', membership_number: '', member_signing_report: '',
    products_with_cta: '', srn_number: '', audit_committee_invited: '', audit_committee_attended: '',
    date_of_signing: '', place_of_signing: '',
    disclosure_audit_conformity: '', disclosure_information_explanation: '',
    disclosure_cost_records: '', disclosure_branches_not_visited: '', disclosure_companies_act: '',
    disclosure_internal_audit: '', disclosure_true_fair_view: '', disclosure_audited_certified: '',
    auditors_observations: '',
  })

  // Load saved data
  useEffect(() => {
    getPartA2().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  // Sync base fields into form
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({
        ...prev,
        company_name: base.company_name,
        cost_auditor_name: base.cost_auditor_name,
        membership_number: base.membership_number,
      }))
    }
  }, [loading, base])

  const set = (field: keyof PartA2Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await savePartA2({ ...form, ...base })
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
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - A2</h2>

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
            2. General Details of Cost Auditor
          </h2>

          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center">

            <label className={labelCls}>1. Whether cost auditor is lead auditor</label>
            <div className="flex gap-3">
              {(['Yes', 'No'] as const).map(v => (
                <button key={v} onClick={() => set('is_lead_auditor', TOGGLE(form.is_lead_auditor, v))}
                  className={toggleCls(form.is_lead_auditor === v)}>{v}</button>
              ))}
            </div>

            <label className={labelCls}>2. Category of cost auditor</label>
            <input value={form.auditor_category} onChange={e => set('auditor_category', e.target.value)} className={inputCls} />

            <label className={labelCls}>3. Firm's registration number</label>
            <input value={form.firm_registration_number} onChange={e => set('firm_registration_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>4. Name of cost auditor/cost auditor’s firm</label>
            <input value={form.cost_auditor_name} onChange={e => set('cost_auditor_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>5. PAN of cost auditor/cost auditor’s firm</label>
            <input value={form.pan_number} onChange={e => set('pan_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>6. Address of cost auditor or cost auditor’s firm</label>
            <input value={form.address} onChange={e => set('address', e.target.value)} className={inputCls} />

            <label className={labelCls}>7. Email id of cost auditor or cost auditor’s firm</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />

            <label className={labelCls}>8. Membership number of member signing report</label>
            <input value={form.membership_number} onChange={e => set('membership_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>9. Name of member signing report</label>
            <input value={form.member_signing_report} onChange={e => set('member_signing_report', e.target.value)} className={inputCls} />

            <label className={labelCls}>10. Name(s) of product(s) or service(s) with CTA heading</label>
            <input value={form.products_with_cta} onChange={e => set('products_with_cta', e.target.value)} className={inputCls} />

            <label className={labelCls}>11. SRN number of Form CRA-2</label>
            <input value={form.srn_number} onChange={e => set('srn_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>12(a). Number of audit committee meetings during the year for which Cost Auditor was invited</label>
            <input type="number" value={form.audit_committee_invited} onChange={e => set('audit_committee_invited', e.target.value)} className={inputCls} />

            <label className={labelCls}>12(b). Number of audit committee meetings attended by the Cost Auditor during year</label>
            <input type="number" value={form.audit_committee_attended} onChange={e => set('audit_committee_attended', e.target.value)} className={inputCls} />

            <label className={labelCls}>13. Date of signing cost audit report and annexure by cost auditor</label>
            <input type="date" value={form.date_of_signing} onChange={e => set('date_of_signing', e.target.value)} className={inputCls} />

            <label className={labelCls}>14. Place of signing cost audit report and annexure by cost auditor</label>
            <input value={form.place_of_signing} onChange={e => set('place_of_signing', e.target.value)} className={inputCls} />
          </div>

          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5 mt-6">
            Disclosure of cost auditors qualifications or adverse remarks in cost auditors report
          </h2>

          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center">

            <label className={labelCls}>1. Disclosure regarding audit of cost records in conformity with Cost Auditing Standards</label>
            <textarea value={form.disclosure_audit_conformity} onChange={e => set('disclosure_audit_conformity', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>2. Disclosure relating to availability of information and explanation for purpose of cost audit</label>
            <textarea value={form.disclosure_information_explanation} onChange={e => set('disclosure_information_explanation', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>3. Disclosure relating to maintenance of cost records as per rule 5 of the companies cost records and audit rules 2014</label>
            <textarea value={form.disclosure_cost_records} onChange={e => set('disclosure_cost_records', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>4. Disclosure relating to availability of cost records of branches not visited</label>
            <textarea value={form.disclosure_branches_not_visited} onChange={e => set('disclosure_branches_not_visited', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>5. Disclosure regarding availability of information as per companies act 2013</label>
            <textarea value={form.disclosure_companies_act} onChange={e => set('disclosure_companies_act', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>6. Disclosure relating to adequacy of internal audit of cost records</label>
            <textarea value={form.disclosure_internal_audit} onChange={e => set('disclosure_internal_audit', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>7. Disclosure relating to true and fair view of cost of production or service cost of sales margin and other information</label>
            <textarea value={form.disclosure_true_fair_view} onChange={e => set('disclosure_true_fair_view', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>8. Disclosure relating to availability of audited and certified cost statements and schedules for each unit and each product or service</label>
            <textarea value={form.disclosure_audited_certified} onChange={e => set('disclosure_audited_certified', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>9. Cost auditors observations or suggestions</label>
            <textarea value={form.auditors_observations} onChange={e => set('auditors_observations', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />
          </div>

          {/* Signature */}
          <SignatureSection
            base={{ ...base, cost_auditor_name: form.cost_auditor_name, membership_number: form.membership_number }}
            onUpdate={(field, val) => {
              updateBase(field, val)
              if (['cost_auditor_name','membership_number'].includes(field))
                set(field as keyof PartA2Data, val)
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

export default PartA2