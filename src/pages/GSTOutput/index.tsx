// Path: src/pages/GSTOutput/index.tsx

import React, { useState, useEffect } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { saveGSTOutput, getGSTOutput } from '../../services/reports'
import { FilterGate } from '../../components/FilterGate'

interface GSTRow {
  key: string
  label: string
  sno?: string
  naCol?: string
  isHeader?: boolean
}

const ROWS: GSTRow[] = [
  { key: 'h_duties',         label: 'Duties/ Taxes Payable',          isHeader: true },
  { key: 'h_excise',         label: 'Excise Duty',                     isHeader: true },
  { key: 'domestic',         sno: '1',  label: 'Domestic' },
  { key: 'export_',          sno: '2',  label: 'Export' },
  { key: 'stock_transfers',  sno: '3',  label: 'Stock Transfers' },
  { key: 'others_excise',    sno: '4',  label: 'Others, if any' },
  { key: 'total_excise',     sno: '5',  label: 'Total (1 to 4)' },
  { key: 'h_gst',            label: 'Goods & Services Tax',            isHeader: true },
  { key: 'outward_taxable',  sno: '6',  label: 'Outward Taxable Supplies (other than zero rated, Nil Rated and Exempted)' },
  { key: 'outward_zero',     sno: '7',  label: 'Outward Taxable Supplies (zero rated)' },
  { key: 'inward_reverse',   sno: '8',  label: 'Inward Supplies (liable to Reverse Charge)' },
  { key: 'other_outward',    sno: '9',  label: 'Other Outward Supplies (Nil Rated, Exempted)' },
  { key: 'non_gst',          sno: '10', label: 'Non-GST Outward Supplies' },
  { key: 'total_gst',        sno: '11', label: 'Total (6 to 10)' },
  { key: 'total_duties',     sno: '12', label: 'Total Duties / Taxes Payable (5 + 11)' },
  { key: 'h_paid',           label: 'Duties/Taxes paid [ITC Utilised and Cash Ledger]', isHeader: true },
  { key: 'h_itc',            label: 'GST - Input Tax Credit Utilised', isHeader: true },
  { key: 'cgst_itc',         sno: '13', label: 'CGST',                 naCol: 'taxable' },
  { key: 'sgst_itc',         sno: '14', label: 'SGST / UTGST',         naCol: 'taxable' },
  { key: 'igst_itc',         sno: '15', label: 'IGST',                 naCol: 'taxable' },
  { key: 'cess_itc',         sno: '16', label: 'Cess',                 naCol: 'taxable' },
  { key: 'transitional',     sno: '17', label: 'Transitional Credit',  naCol: 'taxable' },
  { key: 'total_itc',        sno: '18', label: 'Total Input Tax Credit Utilised (13 to 17)', naCol: 'taxable' },
  { key: 'cash_ledger',      sno: '19', label: 'Payment through Cash Ledger',                naCol: 'taxable' },
  { key: 'total_paid',       sno: '20', label: 'Total Duties/Taxes Paid (18 + 19)',          naCol: 'taxable' },
  { key: 'difference',       sno: '',   label: 'Difference between Taxes Paid and Payable (12 - 20)', naCol: 'taxable' },
  { key: 'interest_penalty', sno: '21', label: 'Interest/Penalty/Fines Paid',               naCol: 'taxable' },
]

const COLS = ['taxable', 'excise', 'cgst', 'sgst', 'igst', 'cess'] as const
const COL_LABELS: Record<string, string> = {
  taxable: 'Taxable Value / Assessable Value Rs.',
  excise: 'Excise Duty Rs.',
  cgst: 'CGST Rs.',
  sgst: 'SGST / UTGST Rs.',
  igst: 'IGST Rs.',
  cess: 'Cess Rs.',
}

type LocationKey = 'A' | 'B' | 'All'
const LOCATIONS: LocationKey[] = ['A', 'B', 'All']

type RowValues = Record<string, Record<string, string>>

const thCls = "border border-gray-200 px-2 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-2 py-1 text-xs"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded text-right"

const GSTOutput: React.FC = () => {
  const { base } = useReportBase()
  const [values, setValues] = useState<Record<LocationKey, RowValues>>({ A: {}, B: {}, All: {} })
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  // Init empty values
  useEffect(() => {
    const init: RowValues = {}
    ROWS.forEach(r => {
      if (!r.isHeader) {
        init[r.key] = {}
        COLS.forEach(c => { init[r.key][c] = '' })
      }
    })
    setValues({ A: { ...init }, B: { ...init }, All: { ...init } })

    getGSTOutput().then(data => {
      if (data?.data) setValues(data.data)
    })
  }, [])

  const set = (loc: LocationKey, rowKey: string, col: string, val: string) => {
    setValues(prev => ({
      ...prev,
      [loc]: {
        ...prev[loc],
        [rowKey]: { ...prev[loc][rowKey], [col]: val },
      },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await saveGSTOutput({ ...base, values })
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  const renderTable = (loc: LocationKey) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-4">
        Console-D6 (Location - {loc === 'All' ? 'All Locations' : loc})
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className={thCls} style={{width:50}}>Sl. No.</th>
              <th className={thCls}>Particulars</th>
              {COLS.map(c => <th key={c} className={thCls} style={{width:110}}>{COL_LABELS[c]}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(row => (
              row.isHeader ? (
                <tr key={row.key} className="bg-blue-50">
                  <td colSpan={8} className={tdCls + " font-bold text-blue-700"}>{row.label}</td>
                </tr>
              ) : (
                <tr key={row.key} className="hover:bg-gray-50">
                  <td className={tdCls + " text-center"}>{row.sno}</td>
                  <td className={tdCls}>{row.label}</td>
                  {COLS.map(col => {
                    const isNA = row.naCol === col
                    const cellVal = values[loc]?.[row.key]?.[col] || ''
                    return (
                      <td key={col} className={tdCls + " bg-gray-50"}>
                        {isNA ? (
                          <span className="text-gray-400 text-xs px-2">N/A</span>
                        ) : (
                          <input type="number" value={cellVal}
                            onChange={e => set(loc, row.key, col, e.target.value)}
                            className={inputCls} />
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={true}>
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">GST Output</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        {LOCATIONS.map(loc => renderTable(loc))}

        <div className="flex justify-end gap-3 mb-6">
          <button className="px-5 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium">EDIT</button>
          <button onClick={handleSave} disabled={saving}
            className="px-5 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium disabled:opacity-50">
            {saving ? 'Saving...' : 'SAVE'}
          </button>
        </div>
        </div>
      </FilterGate>
    </div>
  )
}

export default GSTOutput