// Path: src/pages/PartB2ABC/index.tsx

import React, { useState, useEffect } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartB2A, getPartB2A, savePartB2B, savePartB2C } from '../../services/reports'
import type { PartB2AData, PartB2BData, PartB2CData } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'
import { getFinancialYearLabels } from '../../utils/financialYear'

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
const labelCls = "text-sm font-medium text-gray-600"

const PartB2ABC: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  const [formA, setFormA] = useState<PartB2AData>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    product_name: '', cta_heading: '', unit_of_measure: '',
    materials_consumed: {
      raw_materials: '',
      components: '',
      consumables: '',
      stores: '',
      spares: '',
      packaging_materials: '',
      fuel: '',
      power: '',
      water: '',
      other_materials: '',
      total: '',
    }
  })

  const [formB, setFormB] = useState<PartB2BData>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    product_name: '', cta_heading: '', unit_of_measure: '',
    utilities: {
      power: '',
      water: '',
      steam: '',
      compressed_air: '',
      other_utilities: '',
      total: '',
    }
  })

  const [formC, setFormC] = useState<PartB2CData>({
    cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
    financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
    product_name: '', cta_heading: '', unit_of_measure: '',
    industry_specific_expenses: {
      mining: '',
      manufacturing: '',
      services: '',
      other_industry_expenses: '',
      total: '',
    }
  })

  useEffect(() => {
    getPartB2A().then(data => {
      if (data?.data) setFormA(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  useEffect(() => {
    if (!loading) {
      setFormA(prev => ({
        ...prev,
        company_name: base.company_name,
      }))
      setFormB(prev => ({
        ...prev,
        company_name: base.company_name,
      }))
      setFormC(prev => ({
        ...prev,
        company_name: base.company_name,
      }))
    }
  }, [loading, base])

  const setA = (field: keyof PartB2AData, value: string) =>
    setFormA(prev => ({ ...prev, [field]: value }))

  const setAMaterials = (field: keyof PartB2AData['materials_consumed'], value: string) => {
    setFormA(prev => ({ ...prev, materials_consumed: { ...prev.materials_consumed, [field]: value } }))
  }

  const setBUtilities = (field: keyof PartB2BData['utilities'], value: string) => {
    setFormB(prev => ({ ...prev, utilities: { ...prev.utilities, [field]: value } }))
  }

  const setCIndustry = (field: keyof PartB2CData['industry_specific_expenses'], value: string) => {
    setFormC(prev => ({ ...prev, industry_specific_expenses: { ...prev.industry_specific_expenses, [field]: value } }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const [dataA, dataB, dataC] = await Promise.all([
        savePartB2A({ ...formA, ...base }),
        savePartB2B({ ...formB, ...base }),
        savePartB2C({ ...formC, ...base })
      ])
      
      if (dataA.message && dataB.message && dataC.message) { 
        setMsg('✅ All sections saved successfully!'); 
        setTimeout(() => setMsg(''), 3000) 
      } else {
        setError('Save failed for one or more sections')
      }
    } catch { 
      setError('Network error') 
    } finally { 
      setSaving(false) 
    }
  }

  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)

  const handleFilterChange = (filters: any) => {
    if (filters.periodFrom) updateBase('period_from', filters.periodFrom)
    if (filters.periodTo) updateBase('period_to', filters.periodTo)
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} onFilterChange={handleFilterChange} />
      <DashboardInfoBar />
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - B2A, B2B, B2C</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            2A. DETAILS OF MATERIALS CONSUMED
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Product Info */}
          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mb-6">
            <label className={labelCls}>Name of Product</label>
            <input value={formA.product_name} onChange={e => setA('product_name', e.target.value)}
              className={inputCls} />

            <label className={labelCls}>CTA heading</label>
            <input value={formA.cta_heading} onChange={e => setA('cta_heading', e.target.value)}
              className={inputCls} />

            <label className={labelCls}>Unit of Measure</label>
            <input value={formA.unit_of_measure} onChange={e => setA('unit_of_measure', e.target.value)}
              className={inputCls} />
          </div>

          {/* Materials Consumed Table */}
          <h3 className="text-base font-semibold text-blue-600 mb-4">Materials Consumed</h3>

          <div className="overflow-x-auto mb-8">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls}>S No.</th>
                  <th className={thCls}>Particulars</th>
                  <th colSpan={2} className={thCls}>Current Year ({yearLabels.currentYear})</th>
                  <th colSpan={2} className={thCls}>Previous Year ({yearLabels.previousYear})</th>
                </tr>
                <tr>
                  <th></th>
                  <th></th>
                  <th className={thCls}>Amount (Rs.)</th>
                  <th className={thCls}>Rate per Unit (Rs.)</th>
                  <th className={thCls}>Amount (Rs.)</th>
                  <th className={thCls}>Rate per Unit (Rs.)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={tdCls}>1.</td>
                  <td className={tdCls}>Raw Materials</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.raw_materials} onChange={e => setAMaterials('raw_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.raw_materials} onChange={e => setAMaterials('raw_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.raw_materials} onChange={e => setAMaterials('raw_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.raw_materials} onChange={e => setAMaterials('raw_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>2.</td>
                  <td className={tdCls}>Components</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.components} onChange={e => setAMaterials('components', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.components} onChange={e => setAMaterials('components', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.components} onChange={e => setAMaterials('components', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.components} onChange={e => setAMaterials('components', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>3.</td>
                  <td className={tdCls}>Consumables</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.consumables} onChange={e => setAMaterials('consumables', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.consumables} onChange={e => setAMaterials('consumables', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.consumables} onChange={e => setAMaterials('consumables', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.consumables} onChange={e => setAMaterials('consumables', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>4.</td>
                  <td className={tdCls}>Stores</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.stores} onChange={e => setAMaterials('stores', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.stores} onChange={e => setAMaterials('stores', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.stores} onChange={e => setAMaterials('stores', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.stores} onChange={e => setAMaterials('stores', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>5.</td>
                  <td className={tdCls}>Spares</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.spares} onChange={e => setAMaterials('spares', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.spares} onChange={e => setAMaterials('spares', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.spares} onChange={e => setAMaterials('spares', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.spares} onChange={e => setAMaterials('spares', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>6.</td>
                  <td className={tdCls}>Packaging Materials</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.packaging_materials} onChange={e => setAMaterials('packaging_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.packaging_materials} onChange={e => setAMaterials('packaging_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.packaging_materials} onChange={e => setAMaterials('packaging_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.packaging_materials} onChange={e => setAMaterials('packaging_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>7.</td>
                  <td className={tdCls}>Fuel</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.fuel} onChange={e => setAMaterials('fuel', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.fuel} onChange={e => setAMaterials('fuel', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.fuel} onChange={e => setAMaterials('fuel', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.fuel} onChange={e => setAMaterials('fuel', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>8.</td>
                  <td className={tdCls}>Power</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.power} onChange={e => setAMaterials('power', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.power} onChange={e => setAMaterials('power', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.power} onChange={e => setAMaterials('power', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.power} onChange={e => setAMaterials('power', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>9.</td>
                  <td className={tdCls}>Water</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.water} onChange={e => setAMaterials('water', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.water} onChange={e => setAMaterials('water', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.water} onChange={e => setAMaterials('water', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.water} onChange={e => setAMaterials('water', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>10.</td>
                  <td className={tdCls}>Other Materials</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.other_materials} onChange={e => setAMaterials('other_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.other_materials} onChange={e => setAMaterials('other_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.other_materials} onChange={e => setAMaterials('other_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.other_materials} onChange={e => setAMaterials('other_materials', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
                <tr>
                  <td className={tdCls}>11.</td>
                  <td className={tdCls}>Total</td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.total} onChange={e => setAMaterials('total', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.total} onChange={e => setAMaterials('total', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.total} onChange={e => setAMaterials('total', e.target.value)} className={inputCls + " text-right"} /></td>
                  <td className={tdCls}><input type="number" value={formA.materials_consumed.total} onChange={e => setAMaterials('total', e.target.value)} className={inputCls + " text-right"} /></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Part B2B - Utilities Section */}
          <div className="border-t-2 border-gray-200 mt-8 pt-6">
            <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
              2B. DETAILS OF UTILITIES
            </h2>

            {/* Utilities Table */}
            <h3 className="text-base font-semibold text-blue-600 mb-4">Utilities</h3>

            <div className="overflow-x-auto mb-8">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className={thCls}>S No.</th>
                    <th className={thCls}>Particulars</th>
                    <th colSpan={2} className={thCls}>Current Year ({yearLabels.currentYear})</th>
                    <th colSpan={2} className={thCls}>Previous Year ({yearLabels.previousYear})</th>
                  </tr>
                  <tr>
                    <th></th>
                    <th></th>
                    <th className={thCls}>Amount (Rs.)</th>
                    <th className={thCls}>Rate per Unit (Rs.)</th>
                    <th className={thCls}>Amount (Rs.)</th>
                    <th className={thCls}>Rate per Unit (Rs.)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdCls}>1.</td>
                    <td className={tdCls}>Power</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.power} onChange={e => setBUtilities('power', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.power} onChange={e => setBUtilities('power', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.power} onChange={e => setBUtilities('power', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.power} onChange={e => setBUtilities('power', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>2.</td>
                    <td className={tdCls}>Water</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.water} onChange={e => setBUtilities('water', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.water} onChange={e => setBUtilities('water', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.water} onChange={e => setBUtilities('water', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.water} onChange={e => setBUtilities('water', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>3.</td>
                    <td className={tdCls}>Steam</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.steam} onChange={e => setBUtilities('steam', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.steam} onChange={e => setBUtilities('steam', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.steam} onChange={e => setBUtilities('steam', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.steam} onChange={e => setBUtilities('steam', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>4.</td>
                    <td className={tdCls}>Compressed Air</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.compressed_air} onChange={e => setBUtilities('compressed_air', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.compressed_air} onChange={e => setBUtilities('compressed_air', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.compressed_air} onChange={e => setBUtilities('compressed_air', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.compressed_air} onChange={e => setBUtilities('compressed_air', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>5.</td>
                    <td className={tdCls}>Other Utilities</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.other_utilities} onChange={e => setBUtilities('other_utilities', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.other_utilities} onChange={e => setBUtilities('other_utilities', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.other_utilities} onChange={e => setBUtilities('other_utilities', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.other_utilities} onChange={e => setBUtilities('other_utilities', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>6.</td>
                    <td className={tdCls}>Total</td>
                    <td className={tdCls}><input type="number" value={formB.utilities.total} onChange={e => setBUtilities('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.total} onChange={e => setBUtilities('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.total} onChange={e => setBUtilities('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formB.utilities.total} onChange={e => setBUtilities('total', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Part B2C - Industry Specific Expenses Section */}
          <div className="border-t-2 border-gray-200 mt-8 pt-6">
            <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
              2C. DETAILS OF INDUSTRY SPECIFIC OPERATING EXPENSES
            </h2>

            {/* Industry Specific Expenses Table */}
            <h3 className="text-base font-semibold text-blue-600 mb-4">Industry Specific Operating Expenses</h3>

            <div className="overflow-x-auto mb-8">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className={thCls}>S No.</th>
                    <th className={thCls}>Particulars</th>
                    <th colSpan={2} className={thCls}>Current Year ({yearLabels.currentYear})</th>
                    <th colSpan={2} className={thCls}>Previous Year ({yearLabels.previousYear})</th>
                  </tr>
                  <tr>
                    <th></th>
                    <th></th>
                    <th className={thCls}>Amount (Rs.)</th>
                    <th className={thCls}>Rate per Unit (Rs.)</th>
                    <th className={thCls}>Amount (Rs.)</th>
                    <th className={thCls}>Rate per Unit (Rs.)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdCls}>1.</td>
                    <td className={tdCls}>Mining</td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.mining} onChange={e => setCIndustry('mining', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.mining} onChange={e => setCIndustry('mining', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.mining} onChange={e => setCIndustry('mining', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.mining} onChange={e => setCIndustry('mining', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>2.</td>
                    <td className={tdCls}>Manufacturing</td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.manufacturing} onChange={e => setCIndustry('manufacturing', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.manufacturing} onChange={e => setCIndustry('manufacturing', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.manufacturing} onChange={e => setCIndustry('manufacturing', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.manufacturing} onChange={e => setCIndustry('manufacturing', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>3.</td>
                    <td className={tdCls}>Services</td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.services} onChange={e => setCIndustry('services', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.services} onChange={e => setCIndustry('services', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.services} onChange={e => setCIndustry('services', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.services} onChange={e => setCIndustry('services', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>4.</td>
                    <td className={tdCls}>Other Industry Expenses</td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.other_industry_expenses} onChange={e => setCIndustry('other_industry_expenses', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.other_industry_expenses} onChange={e => setCIndustry('other_industry_expenses', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.other_industry_expenses} onChange={e => setCIndustry('other_industry_expenses', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.other_industry_expenses} onChange={e => setCIndustry('other_industry_expenses', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}>5.</td>
                    <td className={tdCls}>Total</td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.total} onChange={e => setCIndustry('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.total} onChange={e => setCIndustry('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.total} onChange={e => setCIndustry('total', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={formC.industry_specific_expenses.total} onChange={e => setCIndustry('total', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                </tbody>
              </table>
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

export default PartB2ABC