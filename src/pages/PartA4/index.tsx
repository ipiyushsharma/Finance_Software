// Path: src/pages/PartA4/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartA4, getPartA4 } from '../../services/reports'
import type { PartA4Data, PartA4Row } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'

const genId = () => Math.random().toString(36).slice(2)

const emptyRow = (sno: number): PartA4Row => ({
  id: genId(), sno, product_service: '', uom: '', cta_heading: '',
  covered_under_audit: '', cy_revenue: '', py_revenue: '',
})

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
const labelCls = "text-sm font-medium text-gray-600"

const PartA4: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [form, setForm] = useState<PartA4Data>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    rows: [emptyRow(1)],
    total_net_operational_revenue_cy: '', total_net_operational_revenue_py: '',
    other_operating_incomes_cy: '', other_operating_incomes_py: '',
    total_operating_incomes_cy: '', total_operating_incomes_py: '',
    other_incomes_cy: '', other_incomes_py: '',
    total_revenue_financial_accounts_cy: '', total_revenue_financial_accounts_py: '',
    exceptional_income_cy: '', exceptional_income_py: '',
    other_comprehensive_income_cy: '', other_comprehensive_income_py: '',
    total_revenue_including_exceptional_cy: '', total_revenue_including_exceptional_py: '',
    turnover_excise_gst_cy: '', turnover_excise_gst_py: '',
    explanation_difference: '',
  })

  useEffect(() => {
    getPartA4().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  useEffect(() => {
    if (!loading) {
      setForm(prev => ({
        ...prev,
        company_name: base.company_name,
      }))
    }
  }, [loading, base])

  const addRow = () => setForm(prev => ({
    ...prev,
    rows: [...prev.rows, emptyRow(prev.rows.length + 1)]
  }))

  const updateRow = useCallback((id: string, field: keyof PartA4Row, value: string) => {
    setForm(prev => ({
      ...prev,
      rows: prev.rows.map(r => r.id === id ? { ...r, [field]: value } : r)
    }))
  }, [])

  const set = (field: keyof PartA4Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await savePartA4({ ...form, ...base })
      if (data.message) { setMsg('✅ Saved successfully!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} />
      <DashboardInfoBar />
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - A4</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            4. PRODUCT/SERVICE DETAILS (for the company as a whole)
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Add Row */}
          <div className="flex justify-end mb-3">
            <button onClick={addRow}
              className="px-4 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600">
              ➕ Add Row
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>Name of Product(s) / Service(s)</th>
                  <th className={thCls}>UOM</th>
                  <th className={thCls}>CTA heading (wherever applicable)</th>
                  <th className={thCls}>Whether Covered under Cost Audit</th>
                  <th colSpan={2} className={thCls}>Net Operational Revenue (net of taxes, duties etc.)</th>
                </tr>
                <tr>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th className={thCls}>2024-25</th>
                  <th className={thCls}>2023-24</th>
                </tr>
                <tr>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th className={thCls}>Rs.</th>
                  <th className={thCls}>Rs.</th>
                </tr>
              </thead>
              <tbody>
                {form.rows.map(row => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className={tdCls}>
                      <input value={row.product_service} onChange={e => updateRow(row.id, 'product_service', e.target.value)} className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input value={row.uom} onChange={e => updateRow(row.id, 'uom', e.target.value)} className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input value={row.cta_heading} onChange={e => updateRow(row.id, 'cta_heading', e.target.value)} className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <select value={row.covered_under_audit} onChange={e => updateRow(row.id, 'covered_under_audit', e.target.value as 'Yes' | 'No' | '')}
                        className={inputCls}>
                        <option value="">Select</option>
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </td>
                    <td className={tdCls}>
                      <input type="number" value={row.cy_revenue} onChange={e => updateRow(row.id, 'cy_revenue', e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    <td className={tdCls}>
                      <input type="number" value={row.py_revenue} onChange={e => updateRow(row.id, 'py_revenue', e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Revenue and Income Details */}
          <div className="mt-6">
            <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-4">
              Revenue and Income Details
            </h2>

            <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center">
              <label className={labelCls}>Total Net Operational Revenue of Manufactured Products or Services</label>
              <div className="flex gap-6">
                <input type="number" value={form.total_net_operational_revenue_cy} onChange={e => set('total_net_operational_revenue_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.total_net_operational_revenue_py} onChange={e => set('total_net_operational_revenue_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Other operating Incomes of Company (Scrap Sale & Others)</label>
              <div className="flex gap-6">
                <input type="number" value={form.other_operating_incomes_cy} onChange={e => set('other_operating_incomes_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.other_operating_incomes_py} onChange={e => set('other_operating_incomes_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Total Operating Incomes of Company</label>
              <div className="flex gap-6">
                <input type="number" value={form.total_operating_incomes_cy} onChange={e => set('total_operating_incomes_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.total_operating_incomes_py} onChange={e => set('total_operating_incomes_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Other Incomes of company</label>
              <div className="flex gap-6">
                <input type="number" value={form.other_incomes_cy} onChange={e => set('other_incomes_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.other_incomes_py} onChange={e => set('other_incomes_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Total revenue as per financial accounts</label>
              <div className="flex gap-6">
                <input type="number" value={form.total_revenue_financial_accounts_cy} onChange={e => set('total_revenue_financial_accounts_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.total_revenue_financial_accounts_py} onChange={e => set('total_revenue_financial_accounts_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>(i) Exceptional and Extra Ordinary Income</label>
              <div className="flex gap-6">
                <input type="number" value={form.exceptional_income_cy} onChange={e => set('exceptional_income_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.exceptional_income_py} onChange={e => set('exceptional_income_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>(ii) Other Comprehensive Income, if any</label>
              <div className="flex gap-6">
                <input type="number" value={form.other_comprehensive_income_cy} onChange={e => set('other_comprehensive_income_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.other_comprehensive_income_py} onChange={e => set('other_comprehensive_income_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Total revenue including Exceptional, Extra Ordinary and Other Comprehensive Income, if any</label>
              <div className="flex gap-6">
                <input type="number" value={form.total_revenue_including_exceptional_cy} onChange={e => set('total_revenue_including_exceptional_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.total_revenue_including_exceptional_py} onChange={e => set('total_revenue_including_exceptional_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>

              <label className={labelCls}>Turnover as per Excise/Service Tax/GST records</label>
              <div className="flex gap-6">
                <input type="number" value={form.turnover_excise_gst_cy} onChange={e => set('turnover_excise_gst_cy', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2024-25" />
                <input type="number" value={form.turnover_excise_gst_py} onChange={e => set('turnover_excise_gst_py', e.target.value)}
                  className={inputCls + " text-right"} placeholder="2023-24" />
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-gray-600 block mb-2">
                <strong>Note:</strong> Explain the difference, if any, between Turnover as per Financial Statements and Turnover as per Excise / Service Tax /GST records.
              </label>
              <textarea value={form.explanation_difference} onChange={e => set('explanation_difference', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />
            </div>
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

export default PartA4