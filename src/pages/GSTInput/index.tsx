// Path: src/pages/GSTInput/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { FilterGate } from '../../components/FilterGate'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'

const getCin = () => { try { return localStorage.getItem('cin') || '' } catch { return '' } }

// ── Table 3.1 rows ────────────────────────────────────────────
const TABLE31_ROWS = [
  { key: '3.1a', label: '3.1(a) Outward taxable supplies (other than zero rated, nil rated and exempted)' },
  { key: '3.1b', label: '3.1(b) Outward taxable supplies (zero rated)' },
  { key: '3.1c', label: '3.1(c) Other outward supplies (Nil rated, Exempted)' },
  { key: '3.1d', label: '3.1(d) Inward supplies (liable to reverse charge)' },
  { key: '3.1e', label: '3.1(e) Non-GST outward supplies' },
]

// ── Table 4 rows ──────────────────────────────────────────────
const TABLE4_ROWS = [
  { key: 'itc_available',       label: 'ITC Available (whether in full or part)', isHeader: true },
  { key: 'import_goods',        label: 'Import of goods' },
  { key: 'import_services',     label: 'Import of services' },
  { key: 'inward_reverse',      label: 'Inward supplies liable to reverse charge (other than 1 & 2 above)' },
  { key: 'inward_isd',          label: 'Inward supplies from ISD' },
  { key: 'all_other_itc',       label: 'All other ITC' },
  { key: 'itc_reversed',        label: 'ITC Reversed', isHeader: true },
  { key: 'rule_42_43',          label: 'As per rules 42 & 43 of CGST Rules' },
  { key: 'others_reversed',     label: 'Others' },
  { key: 'net_itc',             label: 'Net ITC Available (4A) – (4B)' },
  { key: 'ineligible_itc',      label: 'Ineligible ITC', isHeader: true },
  { key: 'section_17_5',        label: 'As per section 17(5)' },
  { key: 'others_ineligible',   label: 'Others' },
]

// ── Table 6.1 rows ────────────────────────────────────────────
const TABLE61_ROWS = [
  { key: 'igst',       label: 'IGST' },
  { key: 'cgst',       label: 'CGST' },
  { key: 'sgst',       label: 'SGST/UTGST' },
  { key: 'cess',       label: 'Cess' },
]

const MONTHS = [
  'Year Total','April','May','June','July','August','September',
  'October','November','December','January','February','March',
]

type T31Cols = 'taxable' | 'igst' | 'cgst' | 'sgst' | 'cess' | 'total'
type T4Cols  = 'igst' | 'cgst' | 'sgst' | 'cess' | 'total'
type T61Cols = 'tax_amount' | 'interest' | 'late_fee' | 'igst' | 'cgst' | 'sgst' | 'cess' | 'total'

const T31_COLS: T31Cols[] = ['taxable','igst','cgst','sgst','cess','total']
const T4_COLS:  T4Cols[]  = ['igst','cgst','sgst','cess','total']
const T61_COLS: T61Cols[] = ['tax_amount','interest','late_fee','igst','cgst','sgst','cess','total']

const T31_LABELS: Record<T31Cols, string> = {
  taxable: 'Taxable Value', igst: 'IGST', cgst: 'CGST', sgst: 'SGST/UTGST', cess: 'Cess', total: 'Total',
}
const T4_LABELS: Record<T4Cols, string> = {
  igst: 'IGST', cgst: 'CGST', sgst: 'SGST/UTGST', cess: 'Cess', total: 'Total',
}
const T61_LABELS: Record<T61Cols, string> = {
  tax_amount: 'Tax Amount', interest: 'Interest', late_fee: 'Late Fee',
  igst: 'IGST', cgst: 'CGST', sgst: 'SGST/UTGST', cess: 'Cess', total: 'Total',
}

type RowData = Record<string, string>

const thCls = "border border-gray-200 px-2 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-2 py-1 text-xs"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded text-right"

const emptyT31 = (): Record<string, RowData> => {
  const o: Record<string, RowData> = {}
  TABLE31_ROWS.forEach(r => { o[r.key] = Object.fromEntries(T31_COLS.map(c => [c, ''])) })
  return o
}
const emptyT4 = (): Record<string, RowData> => {
  const o: Record<string, RowData> = {}
  TABLE4_ROWS.forEach(r => { if (!r.isHeader) o[r.key] = Object.fromEntries(T4_COLS.map(c => [c, ''])) })
  return o
}
const emptyT61 = (): Record<string, RowData> => {
  const o: Record<string, RowData> = {}
  TABLE61_ROWS.forEach(r => { o[r.key] = Object.fromEntries(T61_COLS.map(c => [c, ''])) })
  return o
}

const GSTInput: React.FC = () => {
  const { base, updateBase } = useReportBase()

  const [location, setLocation]   = useState('')
  const [gstin,    setGstin]      = useState('')
  const [password, setPassword]   = useState('')
  const [month,    setMonth]      = useState('select')

  const [t31,  setT31]  = useState<Record<string, Record<string, RowData>>>(
    { 'Year Total': emptyT31() }
  )
  const [t4,   setT4]   = useState<Record<string, Record<string, RowData>>>(
    { 'Year Total': emptyT4() }
  )
  const [t61,  setT61]  = useState<Record<string, Record<string, RowData>>>(
    { 'Year Total': emptyT61() }
  )

  const [remarks, setRemarks] = useState('')
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  // Load saved data
  useEffect(() => {
    const cin = getCin()
    if (!cin) return
    fetch(`/users/get-gst-input/${cin}/`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.data) {
          setT31(data.data.t31 || { 'Year Total': emptyT31() })
          setT4(data.data.t4   || { 'Year Total': emptyT4() })
          setT61(data.data.t61 || { 'Year Total': emptyT61() })
          setRemarks(data.data.remarks || '')
          setLocation(data.data.location || '')
          setGstin(data.data.gstin || '')
        }
      })
  }, [])

  // Active month data
  const activeMonth = month === 'select' ? 'Year Total' : month

  const initMonth = (m: string) => {
    if (!t31[m]) setT31(prev => ({ ...prev, [m]: emptyT31() }))
    if (!t4[m])  setT4(prev  => ({ ...prev, [m]: emptyT4() }))
    if (!t61[m]) setT61(prev => ({ ...prev, [m]: emptyT61() }))
  }

  const handleMonthChange = (m: string) => {
    const key = m === 'select' ? 'Year Total' : m
    setMonth(m)
    initMonth(key)
  }

  const setT31Val = (rowKey: string, col: string, val: string) => {
    setT31(prev => ({
      ...prev,
      [activeMonth]: {
        ...prev[activeMonth],
        [rowKey]: { ...prev[activeMonth]?.[rowKey], [col]: val },
      },
    }))
  }

  const setT4Val = (rowKey: string, col: string, val: string) => {
    setT4(prev => ({
      ...prev,
      [activeMonth]: {
        ...prev[activeMonth],
        [rowKey]: { ...prev[activeMonth]?.[rowKey], [col]: val },
      },
    }))
  }

  const setT61Val = (rowKey: string, col: string, val: string) => {
    setT61(prev => ({
      ...prev,
      [activeMonth]: {
        ...prev[activeMonth],
        [rowKey]: { ...prev[activeMonth]?.[rowKey], [col]: val },
      },
    }))
  }

  const handleFilterChange = useCallback((filters: any) => {
    if (filters.periodFrom) updateBase('period_from', filters.periodFrom)
    if (filters.periodTo) updateBase('period_to', filters.periodTo)
  }, [updateBase])

  const handleSave = async () => {
    setSaving(true)
    const cin = getCin()
    try {
      const res = await fetch('/users/save-gst-input/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...base, cin, t31, t4, t61, remarks, location, gstin }),
      })
      const data = await res.json()
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const cur31  = t31[activeMonth]  || emptyT31()
  const cur4   = t4[activeMonth]   || emptyT4()
  const cur61  = t61[activeMonth]  || emptyT61()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={true} onFilterChange={handleFilterChange}>
        <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">GST Input</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Import / Prefill section */}
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-sm font-semibold text-blue-700 mb-3">
              Details Import From GSTR3B Table 3.1, Table 4, and Table 6.1
            </h3>
            <div className="flex gap-4 items-end flex-wrap">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">Location</label>
                <select value={location} onChange={e => setLocation(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                  <option value="">Select Location</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">GSTIN</label>
                <input value={gstin} onChange={e => setGstin(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <button className="px-5 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">
                Prefill
              </button>
            </div>
          </div>
        </div>

        {/* Filter by Month */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-600">Filter by Month:</label>
            <select value={month} onChange={e => handleMonthChange(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
              <option value="select">Select Month</option>
              {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <span className="text-xs text-gray-400">
              Showing: <strong className="text-blue-600">{activeMonth}</strong>
            </span>
          </div>
        </div>

        {/* Table 3.1 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
          <h3 className="text-sm font-semibold text-blue-600 border-b border-blue-200 pb-2 mb-4">
            Table 3.1 - Details of Outward Supplies and inward supplies liable to reverse charge
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>Particulars</th>
                  {T31_COLS.map(c => <th key={c} className={thCls}>{T31_LABELS[c]}</th>)}
                </tr>
              </thead>
              <tbody>
                {TABLE31_ROWS.map(row => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className={tdCls}>{row.label}</td>
                    {T31_COLS.map(col => (
                      <td key={col} className={tdCls}>
                        <input type="number"
                          value={cur31[row.key]?.[col] || ''}
                          onChange={e => setT31Val(row.key, col, e.target.value)}
                          className={inputCls} placeholder="-" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 4 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
          <h3 className="text-sm font-semibold text-blue-600 border-b border-blue-200 pb-2 mb-4">
            Table 4 - Eligible ITC
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>Particulars</th>
                  {T4_COLS.map(c => <th key={c} className={thCls}>{T4_LABELS[c]}</th>)}
                </tr>
              </thead>
              <tbody>
                {TABLE4_ROWS.map(row => (
                  row.isHeader ? (
                    <tr key={row.key} className="bg-blue-50">
                      <td colSpan={6} className={tdCls + " font-bold text-blue-700"}>{row.label}</td>
                    </tr>
                  ) : (
                    <tr key={row.key} className="hover:bg-gray-50">
                      <td className={tdCls}>{row.label}</td>
                      {T4_COLS.map(col => (
                        <td key={col} className={tdCls}>
                          <input type="number"
                            value={cur4[row.key]?.[col] || ''}
                            onChange={e => setT4Val(row.key, col, e.target.value)}
                            className={inputCls} placeholder="-" />
                        </td>
                      ))}
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 6.1 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
          <h3 className="text-sm font-semibold text-blue-600 border-b border-blue-200 pb-2 mb-4">
            Table 6.1 - Payment of tax
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>Payment of tax</th>
                  {T61_COLS.map(c => <th key={c} className={thCls}>{T61_LABELS[c]}</th>)}
                </tr>
              </thead>
              <tbody>
                {TABLE61_ROWS.map(row => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className={tdCls}>{row.label}</td>
                    {T61_COLS.map(col => (
                      <td key={col} className={tdCls}>
                        <input type="number"
                          value={cur61[row.key]?.[col] || ''}
                          onChange={e => setT61Val(row.key, col, e.target.value)}
                          className={inputCls} placeholder="-" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Remarks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
          <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
          <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none h-20 resize-vertical" />

          <SignatureSection
            base={base} onUpdate={updateBase}
            onEdit={() => {}} onSave={handleSave} saving={saving}
          />
        </div>
      </div>
      </FilterGate>
    </div>
  )
}

export default GSTInput