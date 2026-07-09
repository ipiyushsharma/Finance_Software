// Path: src/pages/PartA3/index.tsx

import React, { useState, useEffect } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartA3, getPartA3 } from '../../services/reports'
import type { PartA3Data } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'

const PartA3: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [form, setForm] = useState<PartA3Data>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    cost_accounting_policy: '', disclosure_cost_centres: '', disclosure_material_cost: '',
    disclosure_overheads: '', disclosure_depreciation: '', disclosure_by_products: '',
    disclosure_inventory_valuation: '', disclosure_inter_unit_transactions: '',
    disclosure_abnormal_costs: '', disclosure_other_policies: '', disclosure_changes_policy: '',
    disclosure_budgetary_control: '',
  })

  // Load saved data
  useEffect(() => {
    getPartA3().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  // Sync base fields into form
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({
        ...prev,
        company_name: base.company_name,
      }))
    }
  }, [loading, base])

  const set = (field: keyof PartA3Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await savePartA3({ ...form, ...base })
      if (data.message) { setMsg('✅ Saved successfully!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const inputCls = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
  const labelCls = "text-sm font-medium text-gray-600"

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} />
      <DashboardInfoBar />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - A3</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            Cost Accounting Policy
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
            Cost Accounting Policy
          </h2>

          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center">

            <label className={labelCls}>(i) Cost accounting policy</label>
            <textarea value={form.cost_accounting_policy} onChange={e => set('cost_accounting_policy', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(ii) Disclosure regarding identification of cost centres, cost objects and cost drivers</label>
            <textarea value={form.disclosure_cost_centres} onChange={e => set('disclosure_cost_centres', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(iii) Disclosure regarding accounting for material cost including packing materials, stores and spares, employee cost, utilities and other relevant cost components</label>
            <textarea value={form.disclosure_material_cost} onChange={e => set('disclosure_material_cost', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(iv) Disclosure regarding accounting, allocation and absorption of overheads.</label>
            <textarea value={form.disclosure_overheads} onChange={e => set('disclosure_overheads', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(v) Disclosure regarding accounting for depreciation or amortization</label>
            <textarea value={form.disclosure_depreciation} onChange={e => set('disclosure_depreciation', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(vi) Disclosure regarding accounting for by- products, joint-products or services and scraps or wastage etc.</label>
            <textarea value={form.disclosure_by_products} onChange={e => set('disclosure_by_products', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(vii) Disclosure regarding basis for inventory valuation.</label>
            <textarea value={form.disclosure_inventory_valuation} onChange={e => set('disclosure_inventory_valuation', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(viii) Disclosure regarding methodology for valuation of inter-unit or inter company and related party transactions.</label>
            <textarea value={form.disclosure_inter_unit_transactions} onChange={e => set('disclosure_inter_unit_transactions', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(ix) Disclosure regarding treatment of abnormal and non-recurring costs including classification of other non-cost items.</label>
            <textarea value={form.disclosure_abnormal_costs} onChange={e => set('disclosure_abnormal_costs', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(x) Disclosure regarding other relevant cost accounting policy adopted by the Company.</label>
            <textarea value={form.disclosure_other_policies} onChange={e => set('disclosure_other_policies', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(xi) Disclosure regarding changes in cost accounting policy during reporting period</label>
            <textarea value={form.disclosure_changes_policy} onChange={e => set('disclosure_changes_policy', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />

            <label className={labelCls}>(xii) Disclosure regarding adequacy of budgetary control system</label>
            <textarea value={form.disclosure_budgetary_control} onChange={e => set('disclosure_budgetary_control', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />
          </div>

          {/* Signature */}
          <SignatureSection
            base={{ ...base }}
            onUpdate={(field, val) => {
              updateBase(field, val)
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

export default PartA3