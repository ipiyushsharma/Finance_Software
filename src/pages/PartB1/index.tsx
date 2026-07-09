// Path: src/pages/PartB1/index.tsx

import React, { useState, useEffect, useCallback } from 'react'
import { DashboardInfoBar } from '../PrimaryAllocation/sections/DashboardInfoBar'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { savePartB1, getPartB1 } from '../../services/reports'
import { getAbsorptionItemCodes, getAbsorptionItemDetails } from '../../services/absorption'
import type { PartB1Data } from '../../types/reports'
import { FilterSelector } from '../../components/FilterSelector'
import { getFinancialYearLabels } from '../../utils/financialYear'

const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-1 py-1"
const inputCls = "w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
const labelCls = "text-sm font-medium text-gray-600"

// ─── Helper: shift a period date back by one financial year ─────────────────
function shiftDateByOneYear(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  d.setFullYear(d.getFullYear() - 1)
  return d.toISOString().split('T')[0]
}

// ─── Helper: derive PY period from CY period ─────────────────────────────────
function getPYPeriod(periodFrom: string, periodTo: string) {
  return {
    pyFrom: shiftDateByOneYear(periodFrom),
    pyTo:   shiftDateByOneYear(periodTo),
  }
}

const emptyForm = (): PartB1Data => ({
  cin: '', company_name: '', unit_name: '', unit_address: '', year_of_company: '',
  financial_year_from: '', financial_year_to: '', reporting_period_from: '', reporting_period_to: '',
  product_name: '', cta_heading: '',
  installed_capacity_uom: '', installed_capacity_cy: '', installed_capacity_py: '',
  capacity_enhanced_uom: '', capacity_enhanced_cy: '', capacity_enhanced_py: '',
  capacity_leased_uom: '', capacity_leased_cy: '', capacity_leased_py: '',
  capacity_loan_license_uom: '', capacity_loan_license_cy: '', capacity_loan_license_py: '',
  total_available_capacity_uom: '', total_available_capacity_cy: '', total_available_capacity_py: '',
  self_manufactured_uom: '', self_manufactured_cy: '', self_manufactured_py: '',
  produced_leased_uom: '', produced_leased_cy: '', produced_leased_py: '',
  produced_job_work_uom: '', produced_job_work_cy: '', produced_job_work_py: '',
  total_production_uom: '', total_production_cy: '', total_production_py: '',
  production_excise_gst_uom: '', production_excise_gst_cy: '', production_excise_gst_py: '',
  capacity_utilization_uom: '', capacity_utilization_cy: '', capacity_utilization_py: '',
  domestic_purchase_uom: '', domestic_purchase_cy: '', domestic_purchase_py: '',
  imports_uom: '', imports_cy: '', imports_py: '',
  total_finished_purchased_uom: '', total_finished_purchased_cy: '', total_finished_purchased_py: '',
  change_in_stock_uom: '', change_in_stock_cy: '', change_in_stock_py: '',
  self_captive_consumption_uom: '', self_captive_consumption_cy: '', self_captive_consumption_py: '',
  other_adjustments_uom: '', other_adjustments_cy: '', other_adjustments_py: '',
  total_adjustments_uom: '', total_adjustments_cy: '', total_adjustments_py: '',
  total_available_quantity_uom: '', total_available_quantity_cy: '', total_available_quantity_py: '',
  domestic_sales_product_uom: '', domestic_sales_product_cy: '', domestic_sales_product_py: '',
  domestic_sales_traded_uom: '', domestic_sales_traded_cy: '', domestic_sales_traded_py: '',
  export_sales_product_uom: '', export_sales_product_cy: '', export_sales_product_py: '',
  export_sales_traded_uom: '', export_sales_traded_cy: '', export_sales_traded_py: '',
  total_quantity_sold_uom: '', total_quantity_sold_cy: '', total_quantity_sold_py: '',
})

const PartB1: React.FC = () => {
  const { base, updateBase, loading } = useReportBase()
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState('')
  const [error,  setError]  = useState('')

  // ── Active filter state (captured from FilterSelector) ─────────────────────
  const [selectedLocation,          setSelectedLocation]          = useState('')
  const [selectedFinancialReporting, setSelectedFinancialReporting] = useState('')

  // ── Item Code selection ─────────────────────────────────────────────────────
  const [itemCodes,          setItemCodes]          = useState<string[]>([])
  const [selectedItemCode,   setSelectedItemCode]   = useState('')
  const [loadingItemCodes,   setLoadingItemCodes]   = useState(false)

  const [form, setForm] = useState<PartB1Data>(emptyForm())

  // ── Derived year labels (dynamic — never hardcoded) ─────────────────────────
  const yearLabels = getFinancialYearLabels(base.period_from, base.period_to)

  // ── Set company_name from base when ready ───────────────────────────────────
  useEffect(() => {
    if (!loading) {
      setForm(prev => ({ ...prev, company_name: base.company_name }))
    }
  }, [loading, base])

  // ── Capture all 4 filters from FilterSelector ───────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFilterChange = useCallback((filters: any) => {
    if (filters.periodFrom !== undefined) updateBase('period_from', filters.periodFrom)
    if (filters.periodTo   !== undefined) updateBase('period_to',   filters.periodTo)
    if (filters.location   !== undefined) setSelectedLocation(filters.location)
    if (filters.financialReporting !== undefined) setSelectedFinancialReporting(filters.financialReporting)
  }, [updateBase])

  // ── Fetch item codes whenever period / location / reportingType changes ─────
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

  // ── Main load: fetch saved PartB1 data OR absorption (CY + PY) ──────────────
  const loadData = useCallback(async (itemCode: string) => {
    if (!itemCode) return

    // 1. Try to load previously saved PartB1 record
    const saved = await getPartB1({
      location:            selectedLocation,
      period_from:         base.period_from,
      period_to:           base.period_to,
      financial_reporting: selectedFinancialReporting,
      item_code:           itemCode,
    })

    if (saved?.data) {
      // Restore saved form data
      setForm(prev => ({ ...prev, ...saved.data }))
      return
    }

    // 2. Fallback: load CY absorption details for item
    const norm = (v: string) => String(v || '').replace(/,/g, '')

    const cyDetails = await getAbsorptionItemDetails(itemCode)

    // 3. Load PY absorption — same item code, period shifted back 1 year
    const { pyFrom, pyTo } = getPYPeriod(base.period_from, base.period_to)
    let pyDetails: Awaited<ReturnType<typeof getAbsorptionItemDetails>> = null

    if (pyFrom && pyTo) {
      // Temporarily swap localStorage context to fetch PY data
      const prevFrom   = localStorage.getItem('selectedPeriodFrom')
      const prevTo     = localStorage.getItem('selectedPeriodTo')
      localStorage.setItem('selectedPeriodFrom', pyFrom)
      localStorage.setItem('selectedPeriodTo',   pyTo)

      try {
        pyDetails = await getAbsorptionItemDetails(itemCode)
      } finally {
        // Restore original context
        if (prevFrom !== null) localStorage.setItem('selectedPeriodFrom', prevFrom)
        else localStorage.removeItem('selectedPeriodFrom')
        if (prevTo !== null) localStorage.setItem('selectedPeriodTo', prevTo)
        else localStorage.removeItem('selectedPeriodTo')
      }
    }

    if (cyDetails) {
      const prodCY  = parseFloat(norm(cyDetails.production_qty)) || 0
      const purchCY = parseFloat(norm(cyDetails.purchase_qty))  || 0
      const prodPY  = parseFloat(norm(pyDetails?.production_qty  ?? '')) || 0
      const purchPY = parseFloat(norm(pyDetails?.purchase_qty    ?? '')) || 0

      setForm(prev => ({
        ...prev,
        product_name:               cyDetails.item_description || prev.product_name,
        cta_heading:                cyDetails.item_hsn_code    || prev.cta_heading,
        // UOMs
        self_manufactured_uom:      cyDetails.item_uom || prev.self_manufactured_uom,
        produced_leased_uom:        cyDetails.item_uom || prev.produced_leased_uom,
        produced_job_work_uom:      cyDetails.item_uom || prev.produced_job_work_uom,
        total_production_uom:       cyDetails.item_uom || prev.total_production_uom,
        domestic_purchase_uom:      cyDetails.item_uom || prev.domestic_purchase_uom,
        imports_uom:                cyDetails.item_uom || prev.imports_uom,
        total_finished_purchased_uom: cyDetails.item_uom || prev.total_finished_purchased_uom,
        other_adjustments_uom:      cyDetails.item_uom || prev.other_adjustments_uom,
        domestic_sales_product_uom: cyDetails.item_uom || prev.domestic_sales_product_uom,
        export_sales_product_uom:   cyDetails.item_uom || prev.export_sales_product_uom,
        self_captive_consumption_uom: cyDetails.item_uom || prev.self_captive_consumption_uom,
        change_in_stock_uom:        cyDetails.item_uom || prev.change_in_stock_uom,
        total_adjustments_uom:      cyDetails.item_uom || prev.total_adjustments_uom,
        total_quantity_sold_uom:    cyDetails.item_uom || prev.total_quantity_sold_uom,
        // CY values
        self_manufactured_cy:       norm(cyDetails.production_qty)       || '0',
        total_production_cy:        String(prodCY),
        domestic_purchase_cy:       norm(cyDetails.purchase_qty)         || '0',
        total_finished_purchased_cy: String(purchCY),
        other_adjustments_cy:       norm(cyDetails.other_adjustment_qty) || '0',
        domestic_sales_product_cy:  norm(cyDetails.sales_domestic_qty)   || '0',
        export_sales_product_cy:    norm(cyDetails.sales_export_qty)     || '0',
        change_in_stock_cy:         String(
          (parseFloat(norm(cyDetails.opening_qty)) || 0) -
          (parseFloat(norm(cyDetails.closing_qty)) || 0)
        ),
        // PY values (from shifted period absorption)
        self_manufactured_py:       norm(pyDetails?.production_qty       ?? '') || '0',
        total_production_py:        String(prodPY),
        domestic_purchase_py:       norm(pyDetails?.purchase_qty         ?? '') || '0',
        total_finished_purchased_py: String(purchPY),
        other_adjustments_py:       norm(pyDetails?.other_adjustment_qty ?? '') || '0',
        domestic_sales_product_py:  norm(pyDetails?.sales_domestic_qty   ?? '') || '0',
        export_sales_product_py:    norm(pyDetails?.sales_export_qty     ?? '') || '0',
        change_in_stock_py:         String(
          (parseFloat(norm(pyDetails?.opening_qty ?? '')) || 0) -
          (parseFloat(norm(pyDetails?.closing_qty ?? '')) || 0)
        ),
      }))
    }
  }, [base.period_from, base.period_to, selectedLocation, selectedFinancialReporting])

  // Trigger load whenever item code or filters change
  useEffect(() => {
    if (selectedItemCode) {
      setForm(emptyForm())  // reset before loading new item
      loadData(selectedItemCode)
    }
  }, [selectedItemCode, loadData])

  // ── Auto-calc: Total Production (CY) ────────────────────────────────────────
  useEffect(() => {
    const a = parseFloat(form.self_manufactured_cy)  || 0
    const b = parseFloat(form.produced_leased_cy)    || 0
    const c = parseFloat(form.produced_job_work_cy)  || 0
    setForm(prev => ({ ...prev, total_production_cy: String(a + b + c) }))
  }, [form.self_manufactured_cy, form.produced_leased_cy, form.produced_job_work_cy])

  // ── Auto-calc: Total Production (PY) ────────────────────────────────────────
  useEffect(() => {
    const a = parseFloat(form.self_manufactured_py)  || 0
    const b = parseFloat(form.produced_leased_py)    || 0
    const c = parseFloat(form.produced_job_work_py)  || 0
    setForm(prev => ({ ...prev, total_production_py: String(a + b + c) }))
  }, [form.self_manufactured_py, form.produced_leased_py, form.produced_job_work_py])

  // ── Auto-calc: Total Purchased (CY) ─────────────────────────────────────────
  useEffect(() => {
    const a = parseFloat(form.domestic_purchase_cy) || 0
    const b = parseFloat(form.imports_cy)           || 0
    setForm(prev => ({ ...prev, total_finished_purchased_cy: String(a + b) }))
  }, [form.domestic_purchase_cy, form.imports_cy])

  // ── Auto-calc: Total Purchased (PY) ─────────────────────────────────────────
  useEffect(() => {
    const a = parseFloat(form.domestic_purchase_py) || 0
    const b = parseFloat(form.imports_py)           || 0
    setForm(prev => ({ ...prev, total_finished_purchased_py: String(a + b) }))
  }, [form.domestic_purchase_py, form.imports_py])

  // ── Auto-calc: Total Adjustments & Total Sold (CY) ──────────────────────────
  useEffect(() => {
    const norm = (v: string) => String(v || '').replace(/,/g, '')
    const changeStock = parseFloat(norm(form.change_in_stock_cy))          || 0
    const selfCaptive = parseFloat(norm(form.self_captive_consumption_cy)) || 0
    const otherAdj    = parseFloat(norm(form.other_adjustments_cy))        || 0
    const totalAdj    = changeStock + selfCaptive + otherAdj

    const domA   = parseFloat(norm(form.domestic_sales_product_cy)) || 0
    const domB   = parseFloat(norm(form.domestic_sales_traded_cy))  || 0
    const expA   = parseFloat(norm(form.export_sales_product_cy))   || 0
    const expB   = parseFloat(norm(form.export_sales_traded_cy))    || 0
    const totalSold = domA + domB + expA + expB

    setForm(prev => ({ ...prev, total_adjustments_cy: String(totalAdj), total_quantity_sold_cy: String(totalSold) }))
  }, [
    form.change_in_stock_cy, form.self_captive_consumption_cy, form.other_adjustments_cy,
    form.domestic_sales_product_cy, form.domestic_sales_traded_cy,
    form.export_sales_product_cy,   form.export_sales_traded_cy,
  ])

  // ── Auto-calc: Total Adjustments & Total Sold (PY) ──────────────────────────
  useEffect(() => {
    const norm = (v: string) => String(v || '').replace(/,/g, '')
    const changeStock = parseFloat(norm(form.change_in_stock_py))          || 0
    const selfCaptive = parseFloat(norm(form.self_captive_consumption_py)) || 0
    const otherAdj    = parseFloat(norm(form.other_adjustments_py))        || 0
    const totalAdj    = changeStock + selfCaptive + otherAdj

    const domA   = parseFloat(norm(form.domestic_sales_product_py)) || 0
    const domB   = parseFloat(norm(form.domestic_sales_traded_py))  || 0
    const expA   = parseFloat(norm(form.export_sales_product_py))   || 0
    const expB   = parseFloat(norm(form.export_sales_traded_py))    || 0
    const totalSold = domA + domB + expA + expB

    setForm(prev => ({ ...prev, total_adjustments_py: String(totalAdj), total_quantity_sold_py: String(totalSold) }))
  }, [
    form.change_in_stock_py, form.self_captive_consumption_py, form.other_adjustments_py,
    form.domestic_sales_product_py, form.domestic_sales_traded_py,
    form.export_sales_product_py,   form.export_sales_traded_py,
  ])

  const set = (field: keyof PartB1Data, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  // ── Save with metadata ───────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const data = await savePartB1({
        ...form,
        ...base,
        // Metadata filters used to scope this record
        location:            selectedLocation,
        period_from:         base.period_from,
        period_to:           base.period_to,
        financial_reporting: selectedFinancialReporting,
        item_code:           selectedItemCode,
        item_description:    form.product_name,
      })
      if (data?.message) {
        setMsg('✅ Saved successfully!')
        setTimeout(() => setMsg(''), 3000)
      } else {
        setError(data?.error || 'Save failed')
      }
    } catch {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector showConsolidate={true} onFilterChange={handleFilterChange} />
      <DashboardInfoBar />
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure to the Cost Audit Report</h1>
          <h2 className="text-xl font-semibold text-center text-blue-600 mb-6">PART - B1</h2>

          {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
          {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-5">
              1. QUANTITATIVE INFORMATION (for each product with CTA heading separately)
            </h2>

            <h3 className="text-base font-semibold text-blue-600 mb-4">For Manufacturing Sector</h3>

            {/* Header */}
            <ReportHeader base={base} onUpdate={updateBase} />

            {/* Product Info */}
            <div className="grid grid-cols-[260px_1fr] gap-x-6 gap-y-4 items-center mb-6">
              <label className={labelCls}>Absorption Item Code</label>
              <div>
                <select
                  value={selectedItemCode}
                  onChange={e => setSelectedItemCode(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Select Item Code</option>
                  {itemCodes.map(code => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </select>
                {loadingItemCodes && <div className="text-xs text-gray-500 mt-1">Loading item codes...</div>}
                {!loadingItemCodes && itemCodes.length === 0 && (
                  <div className="text-xs text-gray-500 mt-1">No absorption item codes available.</div>
                )}
              </div>

              <label className={labelCls}>Name of Product</label>
              <input value={form.product_name} onChange={e => set('product_name', e.target.value)}
                className={inputCls} />

              <label className={labelCls}>CTA heading</label>
              <input value={form.cta_heading} onChange={e => set('cta_heading', e.target.value)}
                className={inputCls} />
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className={thCls}>Particulars</th>
                    <th className={thCls}>Unit of Measurement</th>
                    <th className={thCls}>{yearLabels.currentYear}</th>
                    <th className={thCls}>{yearLabels.previousYear}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdCls + " font-medium"}>1. Available Capacity</td>
                    <td></td><td></td><td></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (a) Installed Capacity</td>
                    <td className={tdCls}><input value={form.installed_capacity_uom} onChange={e => set('installed_capacity_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.installed_capacity_cy} onChange={e => set('installed_capacity_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.installed_capacity_py} onChange={e => set('installed_capacity_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (b) Capacity enhanced during the year, if any</td>
                    <td className={tdCls}><input value={form.capacity_enhanced_uom} onChange={e => set('capacity_enhanced_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_enhanced_cy} onChange={e => set('capacity_enhanced_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_enhanced_py} onChange={e => set('capacity_enhanced_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (c) Capacity available through leasing arrangements, if any</td>
                    <td className={tdCls}><input value={form.capacity_leased_uom} onChange={e => set('capacity_leased_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_leased_cy} onChange={e => set('capacity_leased_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_leased_py} onChange={e => set('capacity_leased_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (d) Capacity available through loan license / third parties</td>
                    <td className={tdCls}><input value={form.capacity_loan_license_uom} onChange={e => set('capacity_loan_license_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_loan_license_cy} onChange={e => set('capacity_loan_license_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_loan_license_py} onChange={e => set('capacity_loan_license_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (e) Total available Capacity</td>
                    <td className={tdCls}><input value={form.total_available_capacity_uom} onChange={e => set('total_available_capacity_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_available_capacity_cy} onChange={e => set('total_available_capacity_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_available_capacity_py} onChange={e => set('total_available_capacity_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls + " font-medium"}>2. Actual Production</td>
                    <td></td><td></td><td></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (a) Self manufactured</td>
                    <td className={tdCls}><input value={form.self_manufactured_uom} onChange={e => set('self_manufactured_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.self_manufactured_cy} onChange={e => set('self_manufactured_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.self_manufactured_py} onChange={e => set('self_manufactured_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (b) Produced under leasing arrangements</td>
                    <td className={tdCls}><input value={form.produced_leased_uom} onChange={e => set('produced_leased_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.produced_leased_cy} onChange={e => set('produced_leased_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.produced_leased_py} onChange={e => set('produced_leased_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (c) Produced on loan license / by third parties on job work</td>
                    <td className={tdCls}><input value={form.produced_job_work_uom} onChange={e => set('produced_job_work_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.produced_job_work_cy} onChange={e => set('produced_job_work_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.produced_job_work_py} onChange={e => set('produced_job_work_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (d) Total Production</td>
                    <td className={tdCls}><input value={form.total_production_uom} onChange={e => set('total_production_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_production_cy} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_production_py} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls}>3. Production as per Excise/GST</td>
                    <td className={tdCls}><input value={form.production_excise_gst_uom} onChange={e => set('production_excise_gst_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.production_excise_gst_cy} onChange={e => set('production_excise_gst_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.production_excise_gst_py} onChange={e => set('production_excise_gst_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls}>4. Capacity Utilization (in-house)</td>
                    <td className={tdCls}><input value={form.capacity_utilization_uom} onChange={e => set('capacity_utilization_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_utilization_cy} onChange={e => set('capacity_utilization_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.capacity_utilization_py} onChange={e => set('capacity_utilization_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls + " font-medium"}>5. Finished Goods Purchased</td>
                    <td></td><td></td><td></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (a) Domestic Purchase of Finished Goods</td>
                    <td className={tdCls}><input value={form.domestic_purchase_uom} onChange={e => set('domestic_purchase_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_purchase_cy} onChange={e => set('domestic_purchase_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_purchase_py} onChange={e => set('domestic_purchase_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (b) Imports of Finished Goods</td>
                    <td className={tdCls}><input value={form.imports_uom} onChange={e => set('imports_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.imports_cy} onChange={e => set('imports_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.imports_py} onChange={e => set('imports_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (c) Total Finished Goods Purchased</td>
                    <td className={tdCls}><input value={form.total_finished_purchased_uom} onChange={e => set('total_finished_purchased_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_finished_purchased_cy} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_finished_purchased_py} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls + " font-medium"}>6. Stock and Other Adjustments</td>
                    <td></td><td></td><td></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (a) Change in Stock of Finished Goods</td>
                    <td className={tdCls}><input value={form.change_in_stock_uom} onChange={e => set('change_in_stock_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.change_in_stock_cy} onChange={e => set('change_in_stock_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.change_in_stock_py} onChange={e => set('change_in_stock_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (b) Self / Captive Consumption (incl. samples etc.)</td>
                    <td className={tdCls}><input value={form.self_captive_consumption_uom} onChange={e => set('self_captive_consumption_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.self_captive_consumption_cy} onChange={e => set('self_captive_consumption_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.self_captive_consumption_py} onChange={e => set('self_captive_consumption_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (c) Other Quantitative Adjustments, if any (wastage etc.)</td>
                    <td className={tdCls}><input value={form.other_adjustments_uom} onChange={e => set('other_adjustments_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.other_adjustments_cy} onChange={e => set('other_adjustments_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.other_adjustments_py} onChange={e => set('other_adjustments_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (d) Total Adjustments</td>
                    <td className={tdCls}><input value={form.total_adjustments_uom} onChange={e => set('total_adjustments_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_adjustments_cy} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_adjustments_py} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls}>7. Total Available Quantity for Sale [2(d) + 5(c) + 6(d)]</td>
                    <td className={tdCls}><input value={form.total_available_quantity_uom} onChange={e => set('total_available_quantity_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_available_quantity_cy} onChange={e => set('total_available_quantity_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_available_quantity_py} onChange={e => set('total_available_quantity_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
  
                  <tr>
                    <td className={tdCls + " font-medium"}>8. Actual Sales</td>
                    <td></td><td></td><td></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (a) Domestic Sales of Product</td>
                    <td className={tdCls}><input value={form.domestic_sales_product_uom} onChange={e => set('domestic_sales_product_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_sales_product_cy} onChange={e => set('domestic_sales_product_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_sales_product_py} onChange={e => set('domestic_sales_product_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (b) Domestic Sales of Traded Product</td>
                    <td className={tdCls}><input value={form.domestic_sales_traded_uom} onChange={e => set('domestic_sales_traded_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_sales_traded_cy} onChange={e => set('domestic_sales_traded_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.domestic_sales_traded_py} onChange={e => set('domestic_sales_traded_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (c) Export Sale of Product</td>
                    <td className={tdCls}><input value={form.export_sales_product_uom} onChange={e => set('export_sales_product_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.export_sales_product_cy} onChange={e => set('export_sales_product_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.export_sales_product_py} onChange={e => set('export_sales_product_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (d) Export Sale of Traded Product</td>
                    <td className={tdCls}><input value={form.export_sales_traded_uom} onChange={e => set('export_sales_traded_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.export_sales_traded_cy} onChange={e => set('export_sales_traded_cy', e.target.value)} className={inputCls + " text-right"} /></td>
                    <td className={tdCls}><input type="number" value={form.export_sales_traded_py} onChange={e => set('export_sales_traded_py', e.target.value)} className={inputCls + " text-right"} /></td>
                  </tr>
                  <tr>
                    <td className={tdCls}> (e) Total Quantity Sold</td>
                    <td className={tdCls}><input value={form.total_quantity_sold_uom} onChange={e => set('total_quantity_sold_uom', e.target.value)} className={inputCls} /></td>
                    <td className={tdCls}><input type="number" value={form.total_quantity_sold_cy} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                    <td className={tdCls}><input type="number" value={form.total_quantity_sold_py} readOnly className={inputCls + " text-right bg-gray-50"} /></td>
                  </tr>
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

export default PartB1