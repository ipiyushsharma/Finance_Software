// Path: src/pages/AnnexureA2/index.tsx

import React, { useState, useEffect } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { FilterSelector } from '../../components/FilterSelector'
import { saveAnnexureA2, getAnnexureA2 } from '../../services/reports'
import type { AnnexureA2Data } from '../../types/reports'

const TOGGLE = (val: 'YES' | 'NO' | '', v: 'YES' | 'NO') =>
  val === v ? '' : v

const CATEGORY_OPTIONS = ['LLP', 'Firm', 'Sole Proprietorship'] as const

const AnnexureA2: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [form, setForm] = useState<AnnexureA2Data>({
    cin: '', is_lead_auditor: '', auditor_category: '',
    firm_registration_number: '', firm_registered_years: '',
    pan_number: '', address: '', email: '',
    membership_number: '', partner_signing_report: '',
    director_authorised: '', audit_committee_invited: '',
    audit_committee_attended: '', date_of_signing: '',
    place_of_signing: '', srn_number: '', remarks: '',
    cost_auditor_name: '', director_name: '', din_number: '',
  })

  // Load saved data
  useEffect(() => {
    getAnnexureA2().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  // Sync base fields into form
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({
        ...prev,
        cost_auditor_name: base.cost_auditor_name,
        membership_number: base.membership_number,
        director_name:     base.director_name,
        din_number:        base.din_number,
      }))
    }
  }, [loading, base])

  const set = (field: keyof AnnexureA2Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await saveAnnexureA2({ ...form, ...base })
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
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure-A2</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            General Information of Cost Auditor
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Form fields */}
          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mt-4">

            <label className={labelCls}>1. Whether Cost Auditor is Lead Auditor of All Plants</label>
            <div className="flex gap-3">
              {(['YES', 'NO'] as const).map(v => (
                <button key={v} onClick={() => set('is_lead_auditor', TOGGLE(form.is_lead_auditor, v))}
                  className={toggleCls(form.is_lead_auditor === v)}>{v}</button>
              ))}
            </div>

            <label className={labelCls}>2. Name of Cost Auditor</label>
            <input value={form.cost_auditor_name} onChange={e => set('cost_auditor_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>3. Category of Cost Auditor</label>
            <div className="flex gap-3 flex-wrap">
              {CATEGORY_OPTIONS.map(v => (
                <button key={v} onClick={() => set('auditor_category', form.auditor_category === v ? '' : v)}
                  className={toggleCls(form.auditor_category === v)}>{v}</button>
              ))}
            </div>

            <label className={labelCls}>4. Firm's Registration Number</label>
            <input value={form.firm_registration_number} onChange={e => set('firm_registration_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>5. For How Long Firm has been Registered</label>
            <input type="number" value={form.firm_registered_years} onChange={e => set('firm_registered_years', e.target.value)}
              placeholder="No. of Years" className={inputCls} />

            <label className={labelCls}>6. PAN Number of Cost Auditor</label>
            <input value={form.pan_number} onChange={e => set('pan_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>7. Address of Cost Auditor</label>
            <textarea value={form.address} onChange={e => set('address', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>8. Email ID of Cost Auditor</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />

            <label className={labelCls}>9. Membership Number of Member Signing Report</label>
            <input value={form.membership_number} onChange={e => set('membership_number', e.target.value)} className={inputCls} />

            <label className={labelCls}>10. Name of Partner Signing Report</label>
            <input value={form.partner_signing_report} onChange={e => set('partner_signing_report', e.target.value)} className={inputCls} />

            <label className={labelCls}>11. Name of Director Authorised Signing Report</label>
            <input value={form.director_authorised} onChange={e => set('director_authorised', e.target.value)} className={inputCls} />

            <label className={labelCls}>12. Audit Committee meetings Cost Auditor was invited</label>
            <input type="number" value={form.audit_committee_invited} onChange={e => set('audit_committee_invited', e.target.value)} className={inputCls} />

            <label className={labelCls}>13. Audit Committee meetings attended by Cost Auditor</label>
            <input type="number" value={form.audit_committee_attended} onChange={e => set('audit_committee_attended', e.target.value)} className={inputCls} />

            <label className={labelCls}>14. Date of Signing Cost Audit Report</label>
            <input type="date" value={form.date_of_signing} onChange={e => set('date_of_signing', e.target.value)} className={inputCls} />

            <label className={labelCls}>15. Place of Signing Cost Audit Report</label>
            <input value={form.place_of_signing} onChange={e => set('place_of_signing', e.target.value)} className={inputCls} />

            <label className={labelCls}>16. SRN Number of Form CRA-2</label>
            <input value={form.srn_number} onChange={e => set('srn_number', e.target.value)} className={inputCls} />
          </div>

          {/* Remarks */}
          <div className="mt-5">
            <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
            <textarea value={form.remarks} onChange={e => set('remarks', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />
          </div>

          {/* Signature */}
          <SignatureSection
            base={{ ...base, cost_auditor_name: form.cost_auditor_name, membership_number: form.membership_number, director_name: form.director_name, din_number: form.din_number }}
            onUpdate={(field, val) => {
              updateBase(field, val)
              if (['cost_auditor_name','membership_number','director_name','din_number'].includes(field))
                set(field as keyof AnnexureA2Data, val)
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

export default AnnexureA2