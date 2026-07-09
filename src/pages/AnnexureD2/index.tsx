// Path: src/pages/AnnexureD2/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { FilterGate } from '../../components/FilterGate'
import { saveAnnexureD2, getAnnexureD2 } from '../../services/reports'
import { getFinancialYearLabels } from '../../utils/financialYear'

const ROWS = [
  { key: 'profit_loss_cost',        sno: '1',  label: 'Profit or Loss as per Cost Accounting Records',                    isHeader: false },
  { key: 'audited_products',        sno: '',   label: 'For the audited product(s)/service(s)',                             isHeader: false, isSub: true },
  { key: 'unaudited_products',      sno: '',   label: 'For the un-audited product(s)/service(s)',                          isHeader: false, isSub: true },
  { key: 'add_incomes',             sno: '2',  label: 'Add: Incomes not considered in cost accounts (specify details)',    isHeader: false },
  { key: 'non_cost_income',         sno: '',   label: 'Non Cost Income',                                                   isHeader: false, isSub: true },
  { key: 'less_expenses',           sno: '3',  label: 'Less: Expenses not considered in cost accounts (specify details)',  isHeader: false },
  { key: 'non_cost_expenses',       sno: '',   label: 'Non Cost Expenses',                                                 isHeader: false, isSub: true },
  { key: 'diff_valuation',          sno: '4',  label: 'Difference in Valuation of stock between financial and cost accounts', isHeader: false },
  { key: 'other_adjustments',       sno: '5',  label: 'Other adjustments, if any',                                        isHeader: false },
  { key: 'profit_loss_accounts',    sno: '6',  label: 'Profit or Loss as per Accounts',                                   isHeader: false },
]

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-3 py-2 text-xs"
const inputCls = "w-full px-2 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded text-right"

const AnnexureD2: React.FC = () => {
  const { base, updateBase } = useReportBase()
  const [values,  setValues]  = useState<Record<string, { cy: string; py: string }>>({})
  const [remarks, setRemarks] = useState('')
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  useEffect(() => {
    const init: Record<string, { cy: string; py: string }> = {}
    ROWS.forEach(r => { init[r.key] = { cy: '', py: '' } })
    setValues(init)

    getAnnexureD2().then(data => {
      if (data?.data) {
        setValues(data.data.values || init)
        setRemarks(data.data.remarks || '')
      }
    })
  }, [])

  const set = (key: string, year: 'cy' | 'py', val: string) =>
    setValues(prev => ({ ...prev, [key]: { ...prev[key], [year]: val } }))

  const handleFilterChange = useCallback((newFilters: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    if (newFilters.periodFrom && newFilters.periodTo) {
      updateBase('period_from', newFilters.periodFrom)
      updateBase('period_to', newFilters.periodTo)
    }
  }, [updateBase])

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await saveAnnexureD2({ ...base, values, remarks })
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={true}>
        <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure-D2</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            PROFIT RECONCILIATION (for the company as a whole)
          </h2>

          <ReportHeader base={base} onUpdate={updateBase} />

          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls} style={{width: 60}}>S.No.</th>
                  <th className={thCls}>Particulars</th>
                  <th className={thCls} style={{width: 140}}>Current Year ({yearLabels.currentYear})<br/><span className="font-normal text-gray-400">Amount in Rs.</span></th>
                  <th className={thCls} style={{width: 140}}>Previous Year ({yearLabels.previousYear})<br/><span className="font-normal text-gray-400">Amount in Rs.</span></th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(row => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className={tdCls + " text-center"}>{row.sno}</td>
                    <td className={tdCls + (row.isSub ? ' pl-8 text-gray-500 italic' : ' font-medium')}>{row.label}</td>
                    <td className={tdCls}>
                      <input type="number" value={values[row.key]?.cy || ''}
                        onChange={e => set(row.key, 'cy', e.target.value)} className={inputCls} />
                    </td>
                    <td className={tdCls}>
                      <input type="number" value={values[row.key]?.py || ''}
                        onChange={e => set(row.key, 'py', e.target.value)} className={inputCls} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 h-20 resize-vertical" />
          </div>

          <SignatureSection base={base} onUpdate={updateBase} onEdit={() => {}} onSave={handleSave} saving={saving} />
        </div>
      </div>
      </FilterGate>
    </div>
  )
}

export default AnnexureD2