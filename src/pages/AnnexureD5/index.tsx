// Path: src/pages/AnnexureD5/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { saveAnnexureD5, getAnnexureD5 } from '../../services/reports'
import { FilterGate } from '../../components/FilterGate'
import type { AnnexureD5Row } from '../../types/reports'

const genId = () => Math.random().toString(36).slice(2)
const emptyRow = (sno: number): AnnexureD5Row => ({
  id: genId(), sno, related_party_name: '', nature_of_transaction: '',
  cin_related_party: '', pan_related_party: '', country: '',
  foreign_identification: '', aggregate_quantity: '', avg_transfer_price: '',
  avg_amount: '', avg_normal_price: '', basis_normal_price: '',
})

const BASIS_OPTIONS = [
  'Cost Plus Method', 'Profit Split', 'Transactional Net Margin',
  'Comparable Uncontrolled Price', 'Any Other Method',
]

const COUNTRIES = [
  'Afghanistan','Albania','Algeria','Argentina','Armenia','Australia','Austria','Azerbaijan',
  'Bahrain','Bangladesh','Belgium','Brazil','Canada','China','Colombia','Croatia','Cyprus',
  'Czech Republic','Denmark','Egypt','Finland','France','Germany','Ghana','Greece',
  'Hong Kong','Hungary','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy',
  'Japan','Jordan','Kazakhstan','Kenya','Korea, South','Kuwait','Latvia','Lebanon',
  'Lithuania','Luxembourg','Malaysia','Mexico','Morocco','Netherlands','New Zealand',
  'Nigeria','Norway','Pakistan','Philippines','Poland','Portugal','Qatar','Romania',
  'Russia','Saudi Arabia','Singapore','South Africa','Spain','Sri Lanka','Sweden',
  'Switzerland','Taiwan','Thailand','Turkey','UAE','UK','USA','Ukraine','Uzbekistan',
  'Vietnam','Zimbabwe',
]

const thCls = "border border-gray-200 px-2 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center whitespace-nowrap"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"

const AnnexureD5: React.FC = () => {
  const { base, updateBase } = useReportBase()
  const [rows,    setRows]    = useState<AnnexureD5Row[]>([emptyRow(1)])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [remarks,  setRemarks]  = useState('')
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')
  const [error,    setError]    = useState('')

  useEffect(() => {
    getAnnexureD5().then(data => {
      if (data?.data) {
        setRows(data.data.rows || [emptyRow(1)])
        setRemarks(data.data.remarks || '')
      }
    })
  }, [])

  const addRow = () => setRows(prev => [...prev, emptyRow(prev.length + 1)])

  const deleteSelected = () => {
    setRows(prev => prev.filter(r => !selected.has(r.id)).map((r, i) => ({ ...r, sno: i + 1 })))
    setSelected(new Set())
  }

  const updateRow = useCallback((id: string, field: keyof AnnexureD5Row, value: string) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
  }, [])

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleFilterChange = useCallback((newFilters: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    if (newFilters.periodFrom && newFilters.periodTo) {
      updateBase('period_from', newFilters.periodFrom)
      updateBase('period_to', newFilters.periodTo)
    }
  }, [updateBase])

  const handleSave = async () => {
    setSaving(true)
    try {
      const data = await saveAnnexureD5({ ...base, rows, remarks })
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={true}>
        <div className="max-w-full mx-auto px-2">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure-D5</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            RELATED PARTY TRANSACTION
          </h2>

          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Actions */}
          <div className="flex gap-3 mb-3 mt-4">
            <button onClick={addRow}
              className="px-4 py-1.5 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600">ADD</button>
            <button onClick={deleteSelected} disabled={selected.size === 0}
              className="px-4 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50">DELETE</button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="border-collapse text-xs" style={{minWidth:'max-content'}}>
              <thead>
                <tr>
                  <th className={thCls}>Select</th>
                  <th className={thCls}>S.No.</th>
                  <th className={thCls} style={{minWidth:120}}>Name of Related Party</th>
                  <th className={thCls} style={{minWidth:120}}>Nature of Transaction</th>
                  <th className={thCls} style={{minWidth:100}}>CIN Number</th>
                  <th className={thCls} style={{minWidth:100}}>PAN Number</th>
                  <th className={thCls} style={{minWidth:130}}>Country</th>
                  <th className={thCls} style={{minWidth:120}}>Foreign Party ID</th>
                  <th className={thCls} style={{minWidth:100}}>Aggregate Qty</th>
                  <th className={thCls} style={{minWidth:100}}>Avg Transfer Price</th>
                  <th className={thCls} style={{minWidth:100}}>Avg Amount</th>
                  <th className={thCls} style={{minWidth:100}}>Avg Normal Price</th>
                  <th className={thCls} style={{minWidth:140}}>Basis Normal Price</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id} className={selected.has(row.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                    <td className={tdCls + " text-center"}>
                      <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleSelect(row.id)} />
                    </td>
                    <td className={tdCls + " text-center"}>{row.sno}</td>
                    <td className={tdCls}><input value={row.related_party_name} onChange={e => updateRow(row.id, 'related_party_name', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input value={row.nature_of_transaction} onChange={e => updateRow(row.id, 'nature_of_transaction', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input value={row.cin_related_party} onChange={e => updateRow(row.id, 'cin_related_party', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input value={row.pan_related_party} onChange={e => updateRow(row.id, 'pan_related_party', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}>
                      <select value={row.country} onChange={e => updateRow(row.id, 'country', e.target.value)}
                        className="w-full px-1.5 py-1 text-xs border-0 bg-transparent focus:outline-none focus:bg-blue-50 rounded">
                        <option value="">Select Country</option>
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </td>
                    <td className={tdCls}><input value={row.foreign_identification} onChange={e => updateRow(row.id, 'foreign_identification', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={row.aggregate_quantity} onChange={e => updateRow(row.id, 'aggregate_quantity', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={row.avg_transfer_price} onChange={e => updateRow(row.id, 'avg_transfer_price', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={row.avg_amount} onChange={e => updateRow(row.id, 'avg_amount', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={row.avg_normal_price} onChange={e => updateRow(row.id, 'avg_normal_price', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}>
                      <select value={row.basis_normal_price} onChange={e => updateRow(row.id, 'basis_normal_price', e.target.value)}
                        className="w-full px-1.5 py-1 text-xs border-0 bg-transparent focus:outline-none focus:bg-blue-50 rounded">
                        <option value="">Select</option>
                        {BASIS_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none h-20 resize-vertical" />
          </div>

          <SignatureSection base={base} onUpdate={updateBase} onEdit={() => {}} onSave={handleSave} saving={saving} />
        </div>
      </div>
      </FilterGate>
    </div>
  )
}

export default AnnexureD5