// Path: src/pages/PartB2/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartB2, getPartB2, getPartB1 } from '../../services/reports'
import { getAbsorptionItemCodes, getAbsorptionItemDetails, getAbsorptionCostStatement } from '../../services/absorption'
import type { PartB2Data } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'
import { getFinancialYearLabels } from '../../utils/financialYear'

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
const labelCls = "text-sm font-medium text-gray-600"
const readOnlyCls = inputCls + " text-right bg-gray-50 cursor-default"

const emptyForm = (): PartB2Data => ({
  cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
  financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
  product_name: '', cta_heading: '', unit_of_measure: '',
  // CY quantitative
  production_cy: '', finished_goods_purchased_cy: '', finished_stock_adjustment_cy: '',
  captive_consumption_cy: '', other_adjustments_qty_cy: '', quantity_sold_cy: '',
  // PY quantitative
  production_py: '', finished_goods_purchased_py: '', finished_stock_adjustment_py: '',
  captive_consumption_py: '', other_adjustments_qty_py: '', quantity_sold_py: '',
  // legacy
  production_self: '', production_finished_purchased: '', production_finished_stock_adjustment: '',
  production_captive_consumption: '', production_other_adjustments: '',
  quantity_sold_domestic_product: '', quantity_sold_domestic_traded: '',
  quantity_sold_export_product: '', quantity_sold_export_traded: '',
  cost_statement: {
    materials_consumed: '', process_materials_chemicals: '', utilities: '',
    direct_employees_cost: '', direct_expenses: '', consumable_stores_spares: '',
    repairs_maintenance: '', quality_control_expenses: '', r_and_d_expenses: '',
    technical_know_how_fee_royalty: '', depreciation_amortization: '', other_production_overheads: '',
    industry_specific_expenses: '', total_1_to_13: '', increase_decrease_wip: '',
    credits_recoveries: '', primary_packing_cost: '', cost_of_production_operations: '',
    cost_of_finished_goods_purchased: '', total_cost_of_production_purchases: '',
    increase_decrease_stock_finished_goods: '', self_captive_consumption: '', other_adjustments: '',
    cost_of_production_operations_sold: '', administrative_overheads: '', secondary_packing_cost: '',
    selling_distribution_overheads: '', cost_of_sales_before_finance_charges: '', finance_cost: '',
    cost_of_sales: '', net_sales_realization: '', margin: '',
  }
})

// ── Helper: compute previous year period dates ───────────────
const getPreviousYearPeriod = (periodFrom: string, periodTo: string) => {
  if (!periodFrom || !periodTo) return { period_from: '', period_to: '' }
  try {
    const from = new Date(periodFrom)
    const to = new Date(periodTo)
    from.setFullYear(from.getFullYear() - 1)
    to.setFullYear(to.getFullYear() - 1)
    const fmt = (d: Date) => d.toISOString().slice(0, 10)
    return { period_from: fmt(from), period_to: fmt(to) }
  } catch {
    return { period_from: '', period_to: '' }
  }
}

// ── Empty PY cost statement ──────────────────────────────────
const emptyCostStatement = (): PartB2Data['cost_statement'] => ({
  materials_consumed: '', process_materials_chemicals: '', utilities: '',
  direct_employees_cost: '', direct_expenses: '', consumable_stores_spares: '',
  repairs_maintenance: '', quality_control_expenses: '', r_and_d_expenses: '',
  technical_know_how_fee_royalty: '', depreciation_amortization: '', other_production_overheads: '',
  industry_specific_expenses: '', total_1_to_13: '', increase_decrease_wip: '',
  credits_recoveries: '', primary_packing_cost: '', cost_of_production_operations: '',
  cost_of_finished_goods_purchased: '', total_cost_of_production_purchases: '',
  increase_decrease_stock_finished_goods: '', self_captive_consumption: '', other_adjustments: '',
  cost_of_production_operations_sold: '', administrative_overheads: '', secondary_packing_cost: '',
  selling_distribution_overheads: '', cost_of_sales_before_finance_charges: '', finance_cost: '',
  cost_of_sales: '', net_sales_realization: '', margin: '',
})

// ── Helper: compute cost statement totals ──────────────────────
const calculateCostTotals = (stmt: PartB2Data['cost_statement']): PartB2Data['cost_statement'] => {
  const newStmt = { ...stmt }
  const getVal = (key: keyof PartB2Data['cost_statement']) => parseFloat(String(newStmt[key] || '0').replace(/,/g, '')) || 0

  // 14) Total (1 to 13)
  const val14 = 
    getVal('materials_consumed') + getVal('process_materials_chemicals') + getVal('utilities') + 
    getVal('direct_employees_cost') + getVal('direct_expenses') + getVal('consumable_stores_spares') + 
    getVal('repairs_maintenance') + getVal('quality_control_expenses') + getVal('r_and_d_expenses') + 
    getVal('technical_know_how_fee_royalty') + getVal('depreciation_amortization') + getVal('other_production_overheads') + 
    getVal('industry_specific_expenses')
  newStmt.total_1_to_13 = val14.toFixed(2)

  // 18) Cost of Production/Operations (14 + 15 to 17) -> 14 + 15 - 16 + 17
  const val18 = val14 + getVal('increase_decrease_wip') - getVal('credits_recoveries') + getVal('primary_packing_cost')
  newStmt.cost_of_production_operations = val18.toFixed(2)

  // 20) Total Cost of Production and Purchases (18 + 19)
  const val20 = val18 + getVal('cost_of_finished_goods_purchased')
  newStmt.total_cost_of_production_purchases = val20.toFixed(2)

  // 24) Cost of Production/Operation of Product Sold (20 + 21 to 23) -> 20 + 21 - 22 + 23
  const val24 = val20 + getVal('increase_decrease_stock_finished_goods') - getVal('self_captive_consumption') + getVal('other_adjustments')
  newStmt.cost_of_production_operations_sold = val24.toFixed(2)

  // 28) Cost of Sales before Finance Charges (24 to 27)
  const val28 = val24 + getVal('administrative_overheads') + getVal('secondary_packing_cost') + getVal('selling_distribution_overheads')
  newStmt.cost_of_sales_before_finance_charges = val28.toFixed(2)

  // 30) Cost of Sales (28 + 29)
  const val30 = val28 + getVal('finance_cost')
  newStmt.cost_of_sales = val30.toFixed(2)

  // 32) Margin (31 - 30)
  const val32 = getVal('net_sales_realization') - val30
  newStmt.margin = val32.toFixed(2)

  return newStmt
}

const PartB2: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  // ── Active filter state ──────────────────────────────────────
  const [selectedLocation,           setSelectedLocation]           = useState('')
  const [selectedFinancialReporting, setSelectedFinancialReporting] = useState('')

  // ── Item Code dropdown ───────────────────────────────────────
  const [itemCodes,        setItemCodes]        = useState<string[]>([])
  const [selectedItemCode, setSelectedItemCode] = useState('')
  const [loadingItemCodes, setLoadingItemCodes] = useState(false)
  const [loadingPartB1,    setLoadingPartB1]    = useState(false)

  const [form, setForm] = useState<PartB2Data>(emptyForm())

  // ── Separate PY cost statement state ─────────────────────────
  const [costStatementPy, setCostStatementPy] = useState<PartB2Data['cost_statement']>(emptyCostStatement())

  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)

  // ── Sync company_name from base ──────────────────────────────
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({ ...prev, company_name: base.company_name }))
    }
  }, [loading, base])

  // ── Load saved PartB2 on mount ───────────────────────────────
  useEffect(() => {
    getPartB2().then(data => {
      if (data?.data) setForm(prev => ({ ...prev, ...data.data }))
    })
  }, [])

  // ── Capture all 4 filters ────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFilterChange = useCallback((filters: any) => {
    if (filters.periodFrom !== undefined) updateBase('period_from', filters.periodFrom)
    if (filters.periodTo   !== undefined) updateBase('period_to',   filters.periodTo)
    if (filters.location   !== undefined) setSelectedLocation(filters.location)
    if (filters.financialReporting !== undefined) setSelectedFinancialReporting(filters.financialReporting)
  }, [updateBase])

  // ── Fetch item codes whenever filters change ─────────────────
  useEffect(() => {
    const fetchItemCodes = async () => {
      setLoadingItemCodes(true)
      try {
        const codes = await getAbsorptionItemCodes()
        setItemCodes(codes)
      } catch {
        setItemCodes([])
      } finally {
        setLoadingItemCodes(false)
      }
    }
    fetchItemCodes()
  }, [base.period_from, base.period_to, selectedLocation, selectedFinancialReporting])

  // ── On item code select: fetch Absorption details + Part B1 + Cost Statement ────
  const loadFromPartB1 = useCallback(async (itemCode: string) => {
    if (!itemCode) return
    setLoadingPartB1(true)
    try {
      // Compute previous year period
      const pyPeriod = getPreviousYearPeriod(base.period_from, base.period_to)

      // Fetch all data in parallel:
      // 1. Absorption item details (product_name, cta_heading, uom)
      // 2. Part B1 quantitative data
      // 3. Absorption cost statement for CY
      // 4. Absorption cost statement for PY
      const [absorptionDetails, b1Result, costCy, costPy] = await Promise.all([
        getAbsorptionItemDetails(itemCode),
        getPartB1({
          location:            selectedLocation,
          period_from:         base.period_from,
          period_to:           base.period_to,
          financial_reporting: selectedFinancialReporting,
          item_code:           itemCode,
        }),
        getAbsorptionCostStatement(itemCode, {
          location:            selectedLocation,
          period_from:         base.period_from,
          period_to:           base.period_to,
          financial_reporting: selectedFinancialReporting,
        }),
        getAbsorptionCostStatement(itemCode, {
          location:            selectedLocation,
          period_from:         pyPeriod.period_from,
          period_to:           pyPeriod.period_to,
          financial_reporting: selectedFinancialReporting,
        }),
      ])

      const b1 = b1Result?.data

      // Build CY cost_statement from absorption data
      const cyCostStatement: PartB2Data['cost_statement'] = { ...emptyCostStatement() }
      if (costCy) {
        for (const [key, val] of Object.entries(costCy)) {
          if (key in cyCostStatement) {
            (cyCostStatement as Record<string, string>)[key] = val || '0'
          }
        }
      }

      // Build PY cost_statement from absorption data
      const pyCostStatement: PartB2Data['cost_statement'] = { ...emptyCostStatement() }
      if (costPy) {
        for (const [key, val] of Object.entries(costPy)) {
          if (key in pyCostStatement) {
            (pyCostStatement as Record<string, string>)[key] = val || '0'
          }
        }
      } else {
        // No PY data found — set all to '0'
        for (const key of Object.keys(pyCostStatement)) {
          (pyCostStatement as Record<string, string>)[key] = '0'
        }
      }

      setForm(prev => ({
        ...prev,
        // Product info — from Absorption data
        product_name:    absorptionDetails?.item_description || prev.product_name,
        cta_heading:     absorptionDetails?.item_hsn_code    || prev.cta_heading,
        unit_of_measure: absorptionDetails?.item_uom         || prev.unit_of_measure,
        // CY quantitative — from Part B1 (default to '0' if not found)
        production_cy:                 b1?.total_production_cy          || '0',
        finished_goods_purchased_cy:   b1?.total_finished_purchased_cy  || '0',
        finished_stock_adjustment_cy:  b1?.change_in_stock_cy           || '0',
        captive_consumption_cy:        b1?.self_captive_consumption_cy  || '0',
        other_adjustments_qty_cy:      b1?.other_adjustments_cy         || '0',
        quantity_sold_cy:              b1?.total_quantity_sold_cy        || '0',
        // PY quantitative — from Part B1 (default to '0' if not found)
        production_py:                 b1?.total_production_py          || '0',
        finished_goods_purchased_py:   b1?.total_finished_purchased_py  || '0',
        finished_stock_adjustment_py:  b1?.change_in_stock_py           || '0',
        captive_consumption_py:        b1?.self_captive_consumption_py  || '0',
        other_adjustments_qty_py:      b1?.other_adjustments_py         || '0',
        quantity_sold_py:              b1?.total_quantity_sold_py        || '0',
        // CY cost statement — from Absorption
        cost_statement: calculateCostTotals(cyCostStatement),
      }))

      // Set PY cost statement separately
      setCostStatementPy(calculateCostTotals(pyCostStatement))
    } finally {
      setLoadingPartB1(false)
    }
  }, [base.period_from, base.period_to, selectedLocation, selectedFinancialReporting])

  useEffect(() => {
    if (selectedItemCode) {
      loadFromPartB1(selectedItemCode)
    }
  }, [selectedItemCode, loadFromPartB1])

  const set = (field: keyof PartB2Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const setCost = (field: keyof PartB2Data['cost_statement'], value: string) =>
    setForm(prev => ({ ...prev, cost_statement: calculateCostTotals({ ...prev.cost_statement, [field]: value }) }))

  const setCostPy = (field: keyof PartB2Data['cost_statement'], value: string) =>
    setCostStatementPy(prev => calculateCostTotals({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const data = await savePartB2({ ...form, ...base })
      if (data?.message) {
        setMsg('✅ Saved successfully!')
        setTimeout(() => setMsg(''), 3000)
      } else {
        setError(data?.error || 'Save failed')
      }
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} onFilterChange={handleFilterChange} />
      <DashboardInfoBar />
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
        <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - B2</h2>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
            2. ABRIDGED COST STATEMENT (for each product with CTA heading separately)
          </h2>

          {/* Header */}
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Product Info */}
          <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mb-6">

            {/* Item Code Dropdown */}
            <label className={labelCls}>Absorption Item Code</label>
            <div>
              <select
                value={selectedItemCode}
                onChange={e => setSelectedItemCode(e.target.value)}
                className={inputCls + " border border-gray-200 rounded"}
              >
                <option value="">— Select Item Code (loads from Part B1) —</option>
                {itemCodes.map(code => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
              {loadingItemCodes && <div className="text-xs text-gray-400 mt-1">Loading item codes…</div>}
              {loadingPartB1   && <div className="text-xs text-blue-500 mt-1">Fetching Part B1 data…</div>}
              {!loadingItemCodes && itemCodes.length === 0 && (
                <div className="text-xs text-gray-400 mt-1">No item codes available for selected filters.</div>
              )}
            </div>

            <label className={labelCls}>Name of Product</label>
            <input value={form.product_name} onChange={e => set('product_name', e.target.value)} className={inputCls} />

            <label className={labelCls}>CTA heading</label>
            <input value={form.cta_heading} onChange={e => set('cta_heading', e.target.value)} className={inputCls} />

            <label className={labelCls}>Unit of Measure</label>
            <input value={form.unit_of_measure} onChange={e => set('unit_of_measure', e.target.value)} className={inputCls} />
          </div>

          {/* Quantitative Information Table */}
          <h3 className="text-base font-semibold text-blue-600 mb-4">1. QUANTITATIVE INFORMATION</h3>

          <div className="overflow-x-auto mb-6">
            <table className="w-full border-collapse text-xs">
              <colgroup>
                <col style={{ width: '90px' }} />
                <col />
                <col />
                <col />
                <col />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th className={thCls}></th>
                  <th className={thCls}>Production</th>
                  <th className={thCls}>Finished Goods Purchased</th>
                  <th className={thCls}>Finished Stock Adjustment</th>
                  <th className={thCls}>Captive Consumption</th>
                  <th className={thCls}>Other Adjustments</th>
                  <th className={thCls}>Quantity Sold</th>
                </tr>
              </thead>
              <tbody>
                {/* CY Row */}
                <tr>
                  <td className={tdCls + " text-center font-semibold text-blue-700"}>{yearLabels.currentYear}</td>
                  <td className={tdCls}>
                    <input type="number" value={form.production_cy}
                      onChange={e => set('production_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.finished_goods_purchased_cy}
                      onChange={e => set('finished_goods_purchased_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.finished_stock_adjustment_cy}
                      onChange={e => set('finished_stock_adjustment_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.captive_consumption_cy}
                      onChange={e => set('captive_consumption_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.other_adjustments_qty_cy}
                      onChange={e => set('other_adjustments_qty_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.quantity_sold_cy}
                      onChange={e => set('quantity_sold_cy', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                </tr>
                {/* PY Row */}
                <tr>
                  <td className={tdCls + " text-center font-semibold text-gray-500"}>{yearLabels.previousYear}</td>
                  <td className={tdCls}>
                    <input type="number" value={form.production_py}
                      onChange={e => set('production_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.finished_goods_purchased_py}
                      onChange={e => set('finished_goods_purchased_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.finished_stock_adjustment_py}
                      onChange={e => set('finished_stock_adjustment_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.captive_consumption_py}
                      onChange={e => set('captive_consumption_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.other_adjustments_qty_py}
                      onChange={e => set('other_adjustments_qty_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                  <td className={tdCls}>
                    <input type="number" value={form.quantity_sold_py}
                      onChange={e => set('quantity_sold_py', e.target.value)}
                      className={inputCls + " text-right"} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Cost Statement Table */}
          <h3 className="text-base font-semibold text-blue-600 mb-4">2. ABRIDGED COST STATEMENT</h3>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thCls} rowSpan={2}>S No.</th>
                  <th className={thCls} rowSpan={2}>Particulars</th>
                  <th colSpan={2} className={thCls}>Current Year ({yearLabels.currentYear})</th>
                  <th colSpan={2} className={thCls}>Previous Year ({yearLabels.previousYear})</th>
                </tr>
                <tr>
                  <th className={thCls}>Amount (Rs.)</th>
                  <th className={thCls}>Rate per Unit (Rs.)</th>
                  <th className={thCls}>Amount (Rs.)</th>
                  <th className={thCls}>Rate per Unit (Rs.)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { no: '1.',  label: 'Materials Consumed (specify details as per Para 2A)', field: 'materials_consumed' },
                  { no: '2.',  label: 'Process Materials/Chemicals', field: 'process_materials_chemicals' },
                  { no: '3.',  label: 'Utilities (specify details as per 2B)', field: 'utilities' },
                  { no: '4.',  label: 'Direct Employees Cost', field: 'direct_employees_cost' },
                  { no: '5.',  label: 'Direct Expenses', field: 'direct_expenses' },
                  { no: '6.',  label: 'Consumable Stores and Spares', field: 'consumable_stores_spares' },
                  { no: '7.',  label: 'Repairs and Maintenance', field: 'repairs_maintenance' },
                  { no: '8.',  label: 'Quality Control Expenses', field: 'quality_control_expenses' },
                  { no: '9.',  label: 'Research and Development Expenses', field: 'r_and_d_expenses' },
                  { no: '10.', label: 'Technical know-how Fee / Royalty', field: 'technical_know_how_fee_royalty' },
                  { no: '11.', label: 'Depreciation/Amortization', field: 'depreciation_amortization' },
                  { no: '12.', label: 'Other Production Overheads', field: 'other_production_overheads' },
                  { no: '13.', label: 'Industry Specific Operating Expenses (specify details as per Para 2C)', field: 'industry_specific_expenses' },
                  { no: '14.', label: 'Total (1 to 13)', field: 'total_1_to_13' },
                  { no: '15.', label: 'Increase/Decrease in Work-in-Progress', field: 'increase_decrease_wip' },
                  { no: '16.', label: 'Less: Credits for Recoveries, if any', field: 'credits_recoveries' },
                  { no: '17.', label: 'Primary Packing Cost', field: 'primary_packing_cost' },
                  { no: '18.', label: 'Cost of Production/Operations (14 + 15 to 17)', field: 'cost_of_production_operations' },
                  { no: '19.', label: 'Cost of Finished Goods Purchased', field: 'cost_of_finished_goods_purchased' },
                  { no: '20.', label: 'Total Cost of Production and Purchases (18 + 19)', field: 'total_cost_of_production_purchases' },
                  { no: '21.', label: 'Increase/Decrease in Stock of Finished Goods', field: 'increase_decrease_stock_finished_goods' },
                  { no: '22.', label: 'Less: Self/Captive Consumption (incl. Samples, etc.)', field: 'self_captive_consumption' },
                  { no: '23.', label: 'Other Adjustments (if any)', field: 'other_adjustments' },
                  { no: '24.', label: 'Cost of Production/Operation of Product Sold (20 + 21 to 23)', field: 'cost_of_production_operations_sold' },
                  { no: '25.', label: 'Administrative Overheads', field: 'administrative_overheads' },
                  { no: '26.', label: 'Secondary Packing Cost', field: 'secondary_packing_cost' },
                  { no: '27.', label: 'Selling and Distribution Overheads', field: 'selling_distribution_overheads' },
                  { no: '28.', label: 'Cost of Sales before Finance Charges (24 to 27)', field: 'cost_of_sales_before_finance_charges' },
                  { no: '29.', label: 'Finance Cost', field: 'finance_cost' },
                  { no: '30.', label: 'Cost of Sales (28 + 29)', field: 'cost_of_sales' },
                  { no: '31.', label: 'Net Sales Realization (Net of Taxes and Duties)', field: 'net_sales_realization' },
                  { no: '32.', label: 'Margin [Profit/(Loss) as per Cost Accounts] (31 - 30)', field: 'margin' },
                ].map(row => (
                  <tr key={row.field}>
                    <td className={tdCls}>{row.no}</td>
                    <td className={tdCls}>{row.label}</td>
                    {/* CY Amount — from Absorption current period */}
                    <td className={tdCls}>
                      <input type="number"
                        value={form.cost_statement[row.field as keyof PartB2Data['cost_statement']]}
                        onChange={e => setCost(row.field as keyof PartB2Data['cost_statement'], e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    {/* CY Rate per Unit */}
                    <td className={tdCls}>
                      <input type="text"
                        value=""
                        readOnly
                        className={readOnlyCls} />
                    </td>
                    {/* PY Amount — from Absorption previous year period */}
                    <td className={tdCls}>
                      <input type="number"
                        value={costStatementPy[row.field as keyof PartB2Data['cost_statement']]}
                        onChange={e => setCostPy(row.field as keyof PartB2Data['cost_statement'], e.target.value)}
                        className={inputCls + " text-right"} />
                    </td>
                    {/* PY Rate per Unit */}
                    <td className={tdCls}>
                      <input type="text"
                        value=""
                        readOnly
                        className={readOnlyCls} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signature */}
          <SignatureSection
            base={{ ...base }}
            onUpdate={(field, val) => { updateBase(field, val) }}
            onEdit={() => {}}
            onSave={handleSave}
            saving={saving}
          />
        </div>
      </div>
    </div>
  )
}

export default PartB2