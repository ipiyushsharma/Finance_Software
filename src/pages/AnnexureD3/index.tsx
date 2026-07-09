// Path: src/pages/AnnexureD3/index.tsx

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useReportBase } from '../../hooks/useReportBase'
import { ReportHeader } from '../../components/reports/ReportHeader'
import { SignatureSection } from '../../components/reports/SignatureSection'
import { FilterGate } from '../../components/FilterGate'
import { saveAnnexureD3, getAnnexureD3 } from '../../services/reports'
import { getFinancialYearLabels } from '../../utils/financialYear'

// ── Row Definitions ──────────────────────────────────────────────
const ROWS = [
  { key: 'h_value_addition',     sno: '',    label: 'Value Addition:',                            isHeader: true },
  { key: 'gross_sales',          sno: '1.',  label: 'Gross Sales (excluding sales returns)',       tooltip: '(Gross Revenue As per P & L) - (Export Incentive)' },
  { key: 'less_excise',          sno: '2.',  label: 'Less: Excise duty, etc.' },
  { key: 'net_sales',            sno: '3.',  label: 'Net Sales', isCalculated: true },
  { key: 'export_incentives',    sno: '4.',  label: 'Add: Export Incentives' },
  { key: 'adj_finished_stocks',  sno: '5.',  label: 'Add/Less: Adjustment in Finished Stocks' },
  { key: 'h_bought_inputs',      sno: '6.',  label: 'Less: Cost of bought out inputs',            isHeader: true },
  { key: 'materials_consumed',   sno: '',    label: '(a) Cost of Materials Consumed',             isSub: true },
  { key: 'process_materials',    sno: '',    label: '(b) Process Materials / Chemicals',          isSub: true },
  { key: 'stores_spares',        sno: '',    label: '(c) Consumption of Stores and Spares',       isSub: true },
  { key: 'utilities',            sno: '',    label: '(d) Utilities (e.g. power and fuel)',        isSub: true },
  { key: 'others_a',             sno: '',    label: '(e) Others, if any',                         isSub: true },
  { key: 'total_bought_inputs',  sno: '',    label: 'Total Cost of bought out inputs',            isSub: true, isCalculated: true },
  { key: 'value_added',          sno: '7.',  label: 'Value Added', isCalculated: true },
  { key: 'other_income',         sno: '8.',  label: 'Add: Income from any other sources' },
  { key: 'exceptional_income',   sno: '9.',  label: 'Add: Exceptional, Extra Ordinary and Other Comprehensive Income, if any' },
  { key: 'earnings_available',   sno: '10.', label: 'Earnings available for distribution', isCalculated: true },
  { key: 'h_distribution',       sno: '',    label: 'Distribution of Earnings to:',              isHeader: true },
  { key: 'employees',            sno: '1.',  label: 'Employees as salaries and wages, retirement benefits, etc.' },
  { key: 'shareholders',         sno: '2.',  label: 'Shareholders as dividend' },
  { key: 'retained_funds',       sno: '3.',  label: 'Company as retained funds' },
  { key: 'taxes',                sno: '4.',  label: 'Government as taxes (specify)' },
  { key: 'extraordinary_exp',    sno: '5.',  label: 'Extra Ordinary Expenses' },
  { key: 'others_b',             sno: '6.',  label: 'Others, if any (specify)' },
  { key: 'total_distribution',   sno: '',    label: 'Total distribution of earnings', isCalculated: true },
]

// ── CSS Classes ──────────────────────────────────────────────────
const thCls = "border border-gray-200 px-3 py-2 text-xs font-semibold text-blue-600 bg-gray-50 text-center"
const tdCls = "border border-gray-200 px-3 py-2 text-xs"
const inputCls = "w-full px-2 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded text-right"

// ── Helper: Parse float safely ───────────────────────────────────
const pf = (v: string) => { const n = parseFloat(v || '0'); return isNaN(n) ? 0 : n }


// ── Main Component ───────────────────────────────────────────────
const AnnexureD3: React.FC = () => {
  const { base, updateBase } = useReportBase()
  const [values, setValues] = useState<Record<string, { cy: string; py: string }>>({})
  const [remarks, setRemarks] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  
  // Filter state
  const [filters, setFilters] = useState({
    location: '',
    periodFrom: '',
    periodTo: '',
    financialReporting: ''
  })
  
  // Financial year labels
  const [yearLabels, setYearLabels] = useState({ currentYear: '', previousYear: '' })
  
  // Ledger data for auto-population
  const [loadingLedger, setLoadingLedger] = useState(false)
  const hasFetchedForFilters = useRef<string>('')

  // ── Initialize values ──────────────────────────────────────────
  useEffect(() => {
    const init: Record<string, { cy: string; py: string }> = {}
    ROWS.forEach(r => { if (!r.isHeader) init[r.key] = { cy: '', py: '' } })
    setValues(init)
  }, [])

  // ── Load saved data ────────────────────────────────────────────
  useEffect(() => {
    getAnnexureD3().then(data => {
      if (data?.data) {
        const savedValues = data.data.values || {}
        // Merge with existing to ensure all keys exist
        setValues(prev => {
          const merged: Record<string, { cy: string; py: string }> = { ...prev }
          Object.keys(savedValues).forEach(key => {
            merged[key] = savedValues[key] || merged[key] || { cy: '', py: '' }
          })
          return merged
        })
        setRemarks(data.data.remarks || '')
      }
    })
  }, [])

  // ── Update year labels when period changes ─────────────────────
  useEffect(() => {
    if (filters.periodFrom && filters.periodTo) {
      const labels = getFinancialYearLabels('', filters.periodTo)
      setYearLabels(labels)
    }
  }, [filters.periodFrom, filters.periodTo])

  // ── Fetch ledger data when filters change ──────────────────────
  useEffect(() => {
    if (filters.location && filters.periodFrom && filters.periodTo && filters.financialReporting) {
      const filterKey = `${filters.location}|${filters.periodFrom}|${filters.periodTo}|${filters.financialReporting}`
      // Only fetch if filters have actually changed
      if (hasFetchedForFilters.current !== filterKey) {
        hasFetchedForFilters.current = filterKey
        fetchLedgerData()
      }
    }
  }, [filters.location, filters.periodFrom, filters.periodTo, filters.financialReporting])

  const fetchLedgerData = async () => {
    if (!filters.location || !filters.periodFrom || !filters.periodTo || !filters.financialReporting) return
    
    setLoadingLedger(true)
    try {
      const params = new URLSearchParams({
        location: filters.location,
        period_from: filters.periodFrom,
        period_to: filters.periodTo,
        financial_reporting: filters.financialReporting
      })
      
      const response = await fetch(`/users/get-gl-ledger-data?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        // Auto-populate values from ledger data
        autoPopulateFromLedger(data)
      } else {
        console.warn('Ledger API returned:', response.status, response.statusText)
      }
    } catch (err) {
      console.error('Error fetching ledger data:', err)
    } finally {
      setLoadingLedger(false)
    }
  }

  // ── Auto-populate values from ledger data ──────────────────────
  const autoPopulateFromLedger = (data: { 
    gl_description?: string
    head1?: string
    head2?: string
    head3?: string
    head4?: string
    head5?: string
    amount?: string | number
    amount1?: string | number 
  }[]) => {
    console.log('📊 Received GL Ledger Data:', data.length, 'items')
    
    // Map ledger data to Annexure D3 fields
    // This mapping should be customized based on actual GL ledger descriptions
    const mappings: Record<string, string[]> = {
      'gross_sales': ['sale of product', 'sales revenue', 'revenue from operation', 'total sales', 'sales', 'turnover', 'domestic sale', 'export sale', 'finished goods', 'scrap sale', 'service income'],
      'less_excise': ['excise duty', 'customs duty', 'gst output', 'gst', 'duties'],
      'export_incentives': ['export incentive', 'duty drawback', 'merchandise export', 'service export', 'focd', 'meis', 'seis', 'job work income', 'processing charge'],
      'adj_finished_stocks': ['stock adjustment', 'finished goods', 'inventory change', 'change in stock', 'closing stock', 'opening stock'],
      'materials_consumed': ['raw material', 'material', 'purchases', 'packing material', 'cost of material'],
      'process_materials': ['chemical', 'process material'],
      'stores_spares': ['stores', 'spares', 'loose tools', 'store'],
      'utilities': ['power', 'fuel', 'water', 'electricity', 'diesel', 'gas'],
      'others_a': ['job work charge', 'manufacturing expense'],
      'other_income': ['other income', 'interest income', 'rental income', 'miscellaneous income', 'dividend received', 'rent received', 'profit on sale'],
      'exceptional_income': ['exceptional item', 'extraordinary income', 'windfall gain'],
      'employees': ['salaries', 'wages', 'staff', 'pf', 'esi', 'bonus', 'gratuity', 'leave encashment', 'staff welfare'],
      'shareholders': ['dividend paid', 'dividend', 'interim dividend', 'final dividend'],
      'retained_funds': ['retained earnings', 'surplus', 'general reserve', 'securities premium', 'profit brought forward'],
      'taxes': ['income tax', 'current tax', 'deferred tax', 'tax expense', 'provision for taxation'],
      'extraordinary_exp': ['extraordinary expenses', 'exceptional expenses', 'windfall loss'],
      'others_b': ['other expenses', 'miscellaneous expenses', 'administrative expenses', 'selling expenses', 'finance cost', 'bank charges']
    }

    // Keys that are expenses (should use absolute value)
    const expenseKeys = ['materials_consumed', 'process_materials', 'stores_spares', 'utilities', 'others_a', 'employees', 'taxes', 'extraordinary_exp', 'others_b']

    // Helper to normalize text for matching (handles &, -, spaces)
    const normalizeText = (text: string): string => {
      return text.toLowerCase()
        .replace(/&/g, ' ')
        .replace(/-/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    }

    const newValues: Record<string, { cy: string; py: string }> = {}
    
    Object.entries(mappings).forEach(([key, keywords]) => {
      let cyTotal = 0
      let pyTotal = 0
      
      data.forEach(item => {
        // Combine all text fields for matching
        const combinedText = [
          item.gl_description || '',
          item.head1 || '',
          item.head2 || '',
          item.head3 || '',
          item.head4 || '',
          item.head5 || ''
        ].join(' | ')
        
        // Normalize text for better matching
        const normalizedText = normalizeText(combinedText)
        
        const amount = typeof item.amount === 'number' ? item.amount : parseFloat(item.amount || '0') || 0
        const amount1 = typeof item.amount1 === 'number' ? item.amount1 : parseFloat(item.amount1 || '0') || 0
        
        // Check if any keyword matches (using normalized text)
        const matches = keywords.some(keyword => normalizedText.includes(normalizeText(keyword)))
        
        if (matches) {
          // For expense items, use absolute value (expenses shown as positive in Value Addition format)
          if (expenseKeys.includes(key)) {
            cyTotal += Math.abs(amount)
            pyTotal += Math.abs(amount1)
          } else {
            cyTotal += amount
            pyTotal += amount1
          }
        }
      })
      
      newValues[key] = {
        cy: cyTotal.toString(),
        py: pyTotal.toString()
      }
    })

    console.log('📊 Auto-populated values:', newValues)

    // Debug: Log which rows match for key fields
    const debugFields = ['materials_consumed', 'process_materials', 'stores_spares', 'utilities', 'gross_sales', 'employees']
    debugFields.forEach(field => {
      const keywords = mappings[field] || []
      const matches = data.filter(item => {
        const combinedText = normalizeText([
          item.gl_description || '',
          item.head1 || '',
          item.head2 || '',
          item.head3 || '',
          item.head4 || '',
          item.head5 || ''
        ].join(' '))
        return keywords.some(kw => combinedText.includes(normalizeText(kw)))
      })
      const val = newValues[field]?.cy || '0'
      console.log(`📊 ${field}: ${matches.length} matches, value: ${val}`)
      if (matches.length > 0) {
        console.log(`  Sample:`, matches.slice(0, 3).map(m => ({
          desc: m.gl_description?.substring(0, 40), head2: m.head2, head3: m.head3, amount: m.amount
        })))
      }
    })

    // Only update if there are actual changes
    setValues(prev => {
      let hasChanges = false
      Object.entries(newValues).forEach(([key, val]) => {
        if (prev[key]?.cy !== val.cy || prev[key]?.py !== val.py) {
          hasChanges = true
        }
      })
      return hasChanges ? { ...prev, ...newValues } : prev
    })
  }

  // ── Handle filter changes ──────────────────────────────────────
  const handleFilterChange = useCallback((newFilters: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    setFilters(newFilters)
    
    // Also update the report base period
    if (newFilters.periodFrom && newFilters.periodTo) {
      updateBase('period_from', newFilters.periodFrom)
      updateBase('period_to', newFilters.periodTo)
    }
  }, [updateBase])


  // ── Recalculate computed fields ────────────────────────────────
  const recalculate = useCallback((currentValues: Record<string, { cy: string; py: string }>): Record<string, { cy: string; py: string }> => {
    const v: Record<string, { cy: string; py: string }> = { ...currentValues }
    
    // For each year (cy and py)
    const years = ['cy', 'py'] as const
    years.forEach((year: 'cy' | 'py') => {
      // Net Sales = Gross Sales - Excise Duty
      const grossSales = pf(v.gross_sales?.[year] || '0')
      const excise = pf(v.less_excise?.[year] || '0')
      v.net_sales = { ...v.net_sales, [year]: (grossSales - excise).toString() }
      
      // Total Bought Inputs = sum of (a) to (e)
      const materials = pf(v.materials_consumed?.[year] || '0')
      const processMat = pf(v.process_materials?.[year] || '0')
      const stores = pf(v.stores_spares?.[year] || '0')
      const utilities = pf(v.utilities?.[year] || '0')
      const othersA = pf(v.others_a?.[year] || '0')
      const totalInputs = materials + processMat + stores + utilities + othersA
      v.total_bought_inputs = { ...v.total_bought_inputs, [year]: totalInputs.toString() }
      
      // Value Added = Net Sales + Export Incentives +/- Stock Adjustment - Total Bought Inputs
      const netSales = pf(v.net_sales?.[year] || '0')
      const exportInc = pf(v.export_incentives?.[year] || '0')
      const stockAdj = pf(v.adj_finished_stocks?.[year] || '0')
      const valueAdded = netSales + exportInc + stockAdj - totalInputs
      v.value_added = { ...v.value_added, [year]: valueAdded.toString() }
      
      // Earnings Available = Value Added + Other Income + Exceptional Income
      const otherIncome = pf(v.other_income?.[year] || '0')
      const exceptionalInc = pf(v.exceptional_income?.[year] || '0')
      const earningsAvail = valueAdded + otherIncome + exceptionalInc
      v.earnings_available = { ...v.earnings_available, [year]: earningsAvail.toString() }
      
      // Total Distribution = sum of all distribution items
      const employees = pf(v.employees?.[year] || '0')
      const shareholders = pf(v.shareholders?.[year] || '0')
      const retained = pf(v.retained_funds?.[year] || '0')
      const taxes = pf(v.taxes?.[year] || '0')
      const extraordinaryExp = pf(v.extraordinary_exp?.[year] || '0')
      const othersB = pf(v.others_b?.[year] || '0')
      const totalDist = employees + shareholders + retained + taxes + extraordinaryExp + othersB
      v.total_distribution = { ...v.total_distribution, [year]: totalDist.toString() }
    })
    
    return v
  }, [])

  // ── Handle Save ────────────────────────────────────────────────
  const handleSave = async () => {
    // Recalculate before saving
    const calculatedValues = recalculate(values)
    
    setSaving(true)
    try {
      const data = await saveAnnexureD3({ ...base, values: calculatedValues, remarks })
      if (data.message) { setMsg('✅ Saved!'); setTimeout(() => setMsg(''), 3000) }
      else setError(data.error || 'Save failed')
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  // ── Render ─────────────────────────────────────────────────────
  // Recalculate for display
  const displayValues: Record<string, { cy: string; py: string }> = recalculate(values)

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={true}>
        <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Annexure-D3</h1>

        {msg   && <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm">{msg}</div>}
        {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}
        {loadingLedger && <div className="mb-3 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm">Loading ledger data...</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <ReportHeader base={base} onUpdate={updateBase} />

          {/* Year Labels */}
          {yearLabels.currentYear && (
            <div className="mt-4 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-800">
                <span className="font-semibold">Financial Year Detection:</span>{' '}
                Current Year: <strong>{yearLabels.currentYear}</strong> | 
                Previous Year: <strong>{yearLabels.previousYear}</strong>
              </div>
            </div>
          )}

          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th colSpan={4} className={thCls}>
                    VALUE ADDITION AND DISTRIBUTION OF EARNINGS (for the company as a whole)
                  </th>
                </tr>
                <tr>
                  <th className={thCls} style={{width:60}}></th>
                  <th className={thCls}></th>
                  <th className={thCls} style={{width:140}}>
                    Current Year ({yearLabels.currentYear || 'FY'})<br/>
                    <span className="font-normal text-gray-400">Amount in Rs.</span>
                  </th>
                  <th className={thCls} style={{width:140}}>
                    Previous Year ({yearLabels.previousYear || 'FY'})<br/>
                    <span className="font-normal text-gray-400">Amount in Rs.</span>
                  </th>
                </tr>
                <tr>
                  <th className={thCls}>S.No.</th>
                  <th className={thCls}>Particulars</th>
                  <th className={thCls}>Amount in Rs.</th>
                  <th className={thCls}>Amount in Rs.</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row: { key: string; sno: string; label: string; isHeader?: boolean; isSub?: boolean; isCalculated?: boolean; tooltip?: string }) => (
                  row.isHeader ? (
                    <tr key={row.key} className="bg-blue-50">
                      <td colSpan={4} className={tdCls + " font-bold text-blue-700"}>{row.label}</td>
                    </tr>
                  ) : (
                    <tr key={row.key} className="hover:bg-gray-50">
                      <td className={tdCls + " text-center"}>{row.sno}</td>
                      <td className={tdCls + (row.isSub ? ' pl-8 text-gray-500' : '')}>
                        {row.label}
                        {row.tooltip && (
                          <span className="ml-1 text-blue-400 cursor-help" title={row.tooltip}>ℹ</span>
                        )}
                        {row.isCalculated && (
                          <span className="ml-1 text-xs text-gray-400 italic">(auto)</span>
                        )}
                      </td>
                      <td className={tdCls}>
                        <input 
                          type="text" 
                          value={displayValues[row.key]?.cy || ''}
                          className={`${inputCls} bg-gray-50 text-gray-600 cursor-not-allowed`} 
                          readOnly 
                        />
                      </td>
                      <td className={tdCls}>
                        <input 
                          type="text" 
                          value={displayValues[row.key]?.py || ''}
                          className={`${inputCls} bg-gray-50 text-gray-600 cursor-not-allowed`} 
                          readOnly 
                        />
                      </td>
                    </tr>
                  )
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

export default AnnexureD3