// Path: src/pages/AnnexureD1/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { FilterGate } from '../../components/FilterGate'
import { saveAnnexureD1, getAnnexureD1 } from '../../services/reports'
import { getFinancialYearLabels } from '../../utils/financialYear'
import type { AnnexureD1Row } from '../../types/reports'

const genId = () => Math.random().toString(36).slice(2)

const emptyRow = (sno: number): AnnexureD1Row => ({
  id: genId(), sno, ceta: '', particulars: '',
  cy_sales: '', cy_cost_of_sales: '', cy_margin: '',
  py_sales: '', py_cost_of_sales: '', py_margin: '',
})

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"

const AnnexureD1: React.FC = () => {
  const { base, updateBase } = useReportBase()
  const [rows,   setRows]   = useState<AnnexureD1Row[]>([emptyRow(1)])
  const [remarks, setRemarks] = useState('')
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  useEffect(() => {
    getAnnexureD1().then(data => {
      if (data?.data) {
        setRows(data.data.rows || [emptyRow(1)])
        setRemarks(data.data.remarks || '')
      }
    })
  }, [])

  const addRow = () => setRows(prev => [...prev, emptyRow(prev.length + 1)])

  const updateRow = useCallback((id: string, field: keyof AnnexureD1Row, value: string) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
  }, [])

  const handleFilterChange = useCallback((newFilters: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    if (newFilters.periodFrom && newFilters.periodTo) {
      updateBase('period_from', newFilters.periodFrom)
      updateBase('period_to', newFilters.periodTo)
    }
  }, [updateBase])

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await saveAnnexureD1({ ...base, rows, remarks })
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={true}>
        <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure-D1</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            PRODUCT AND SERVICE PROFITABILITY STATEMENT (for audited products/services)
          </h2>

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
                  <th rowSpan={2} className={thCls}>S.No.</th>
                  <th rowSpan={2} className={thCls}>CETA</th>
                  <th rowSpan={2} className={thCls}>Particulars</th>
                  <th colSpan={3} className={thCls}>Current Year ({yearLabels.currentYear})</th>
                  <th colSpan={3} className={thCls}>Previous Year ({yearLabels.previousYear})</th>
                </tr>
                <tr>
                  {['Sales', 'Cost of Sales', 'Margin'].map(h => (
                    <th key={`cy-${h}`} className={thCls}>{h}<br/><span className="font-normal text-gray-400">Amount in Rs.</span></th>
                  ))}
                  {['Sales', 'Cost of Sales', 'Margin'].map(h => (
                    <th key={`py-${h}`} className={thCls}>{h}<br/><span className="font-normal text-gray-400">Amount in Rs.</span></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className={tdCls + " text-center text-xs"}>{row.sno}</td>
                    <td className={tdCls}>
                      <input value={row.ceta} onChange={e => updateRow(row.id, 'ceta', e.target.value)} className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input value={row.particulars} onChange={e => updateRow(row.id, 'particulars', e.target.value)} className={inputCls} />
                    </td>
                    {(['cy_sales','cy_cost_of_sales','cy_margin','py_sales','py_cost_of_sales','py_margin'] as const).map(f => (
                      <td key={f} className={tdCls}>
                        <input type="number" value={row[f]} onChange={e => updateRow(row.id, f, e.target.value)}
                          className={inputCls + " text-right"} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SignatureSection base={base} onUpdate={updateBase} onEdit={() => {}} onSave={handleSave} saving={saving} />
        </div>
      </div>
      </FilterGate>
    </div>
  )
}

export default AnnexureD1