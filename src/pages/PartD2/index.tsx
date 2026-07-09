// Path: src/pages/PartD2/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartD2, getPartD2 } from '../../services/reports'
import type { PartD2Data } from '../../types/reports'
import { FilterGate } from '../../components/FilterGate'
import { getFinancialYearLabels } from '../../utils/financialYear'

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
const labelCls = "text-sm font-medium text-gray-600"

const PartD2: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)
  const [form, setForm] = useState<PartD2Data>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    product_name: '', cta_heading: '', unit_of_measure: '',
    rows: [],
    total_amount_cy: '',
    total_amount_py: '',
  })

  useEffect(() => {
    getPartD2().then(data => {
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

  const set = (field: keyof PartD2Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const setRow = (idx: number, field: keyof PartD2Data['rows'][0], value: string) => {
    setForm(prev => ({
      ...prev,
      rows: prev.rows.map((r, i) => i === idx ? { ...r, [field]: value } : r)
    }))
  }

  const addRow = () => {
    const nextSno = (form.rows.at(-1)?.sno || 0) + 1
    setForm(prev => ({
      ...prev,
      rows: [...prev.rows, {
        id: crypto.randomUUID(),
        sno: nextSno,
        cost_centre: '',
        cost_element: '',
        cy_amount: '',
        py_amount: '',
      }]
    }))
  }

  const removeRow = (idx: number) => {
    setForm(prev => ({
      ...prev,
      rows: prev.rows.filter((_, i) => i !== idx)
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await savePartD2({ ...form, ...base })
      if (data.message) { setMsg('✅ Saved successfully!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const handleFilterChange = useCallback((filters: any) => {
    if (filters.periodFrom) updateBase('period_from', filters.periodFrom)
    if (filters.periodTo) updateBase('period_to', filters.periodTo)
  }, [updateBase])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={true} onFilterChange={handleFilterChange}>
        <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - D2</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            D2. DETAILS OF COST CENTRE WISE COST OF PRODUCTION OF EACH PRODUCT
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Product Info */}
          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mb-6">
            <label className={labelCls}>Name of Product</label>
            <input value={form.product_name} onChange={e => set('product_name', e.target.value)}
              className={inputCls} />

            <label className={labelCls}>CTA heading</label>
            <input value={form.cta_heading} onChange={e => set('cta_heading', e.target.value)}
              className={inputCls} />

            <label className={labelCls}>Unit of Measure</label>
            <input value={form.unit_of_measure} onChange={e => set('unit_of_measure', e.target.value)}
              className={inputCls} />
          </div>

          {/* Table */}
          <div className="overflow-x-auto mb-6">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>S No.</th>
                  <th className={thCls}>Cost Centre</th>
                  <th className={thCls}>Cost Element</th>
                  <th className={thCls}>Current Year ({yearLabels.currentYear || 'FY'}) Amount (Rs.)</th>
                  <th className={thCls}>Previous Year ({yearLabels.previousYear || 'FY'}) Amount (Rs.)</th>
                  <th className={thCls}>Action</th>
                </tr>
              </thead>
              <tbody>
                {form.rows.map((row, idx) => (
                  <tr key={row.id}>
                    <td className={tdCls}>
                      <input type="number" value={row.sno} onChange={e => setRow(idx, 'sno', e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    <td className={tdCls}>
                      <input value={row.cost_centre} onChange={e => setRow(idx, 'cost_centre', e.target.value)}
                        className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input value={row.cost_element} onChange={e => setRow(idx, 'cost_element', e.target.value)}
                        className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input type="number" value={row.cy_amount} onChange={e => setRow(idx, 'cy_amount', e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    <td className={tdCls}>
                      <input type="number" value={row.py_amount} onChange={e => setRow(idx, 'py_amount', e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    <td className={tdCls}>
                      <button onClick={() => removeRow(idx)}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className={tdCls}></td>
                  <td className={tdCls}></td>
                  <td className={tdCls}></td>
                  <td className={tdCls}>
                    <input type="number" value={form.total_amount_cy} onChange={e => set('total_amount_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.total_amount_py} onChange={e => set('total_amount_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center">
            <button onClick={addRow}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
              Add Row
            </button>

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
      </FilterGate>
    </div>
  )
}

export default PartD2