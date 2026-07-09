type AbsorptionRow = Record<string, string>

const getCin = () => {
  try {
    return localStorage.getItem('cin') || ''
  } catch {
    return ''
  }
}

const getCtx = () => {
  return {
    location: localStorage.getItem('selectedLocation') || '',
    period_from: localStorage.getItem('selectedPeriodFrom') || '',
    period_to: localStorage.getItem('selectedPeriodTo') || '',
    financial_reporting: localStorage.getItem('selectedFinancialReporting') || '',
  }
}

const normalizeRow = (row: { id: string; values: Record<string, string> }) => {
  return Object.entries(row.values).reduce<Record<string, string>>((acc, [key, value]) => {
    const normalizedKey = key === 'srNo' ? 'sr_no' : key
    acc[normalizedKey] = String(value ?? '')
    return acc
  }, {})
}

export const saveAbsorption = async (rows: Array<{ id: string; values: Record<string, string> }>) => {
  const cin = getCin()
  if (!cin) {
    throw new Error('CIN is not set')
  }

  const ctx = getCtx()
  const payloadRows = rows.map(normalizeRow)

  const res = await fetch('/users/save-absorption', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cin, ...ctx, rows: payloadRows }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || data?.message || 'Failed to save absorption data')
  }
  return data
}

export const getAbsorptionItemCodes = async (): Promise<string[]> => {
  const cin = getCin()
  if (!cin) return []

  const ctx = getCtx()
  const params = new URLSearchParams()
  if (ctx.location) params.set('location', ctx.location)
  if (ctx.period_from) params.set('period_from', ctx.period_from)
  if (ctx.period_to) params.set('period_to', ctx.period_to)
  if (ctx.financial_reporting) params.set('financial_reporting', ctx.financial_reporting)

  const query = params.toString() ? `?${params.toString()}` : ''
  const res = await fetch(`/users/get-absorption/${cin}/${query}`)
  if (!res.ok) return []

  const data = await res.json().catch(() => ({}))
  if (!data?.data || !Array.isArray(data.data)) return []

  const codes = Array.from(new Set(
    data.data
      .map((row: any) => String(row.item_code || '').trim())
      .filter((code: string) => code !== ''),
  ))

  return codes
}

export const getAbsorptionItemDetails = async (itemCode: string) => {
  const cin = getCin()
  if (!cin || !itemCode) return null

  const ctx = getCtx()
  const params = new URLSearchParams()
  if (ctx.location) params.set('location', ctx.location)
  if (ctx.period_from) params.set('period_from', ctx.period_from)
  if (ctx.period_to) params.set('period_to', ctx.period_to)
  if (ctx.financial_reporting) params.set('financial_reporting', ctx.financial_reporting)

  const query = params.toString() ? `?${params.toString()}` : ''
  const res = await fetch(`/users/get-absorption/${cin}/${query}`)
  if (!res.ok) return null

  const data = await res.json().catch(() => ({}))
  if (!data?.data || !Array.isArray(data.data)) return null

  const row = data.data.find((r: any) => String(r.item_code || '').trim() === String(itemCode).trim())
  if (!row) return null

  console.log('Absorption row data:', row)

  return {
    item_description: String(row.item_description || ''),
    item_hsn_code: String(row.item_hsn_code || ''),
    item_uom: String(row.item_uom || ''),
    production_qty: String(row.production_qty || ''),
    purchase_qty: String(row.purchase_qty || ''),
    other_adjustment_qty: String(row.other_adjustment_qty || ''),
    sales_domestic_qty: String(row.sales_domestic_qty || ''),
    sales_export_qty: String(row.sales_export_qty || ''),
    opening_qty: String(row.opening_qty || ''),
    closing_qty: String(row.closing_qty || ''),
  }
}

// ── Mapping from absorption oh_* keys to PartB2 cost_statement keys ──
const OH_TO_COST_STATEMENT: Record<string, string> = {
  oh_1_material_consumed: 'materials_consumed',
  oh_2_process_material: 'process_materials_chemicals',
  oh_3_utilities: 'utilities',
  oh_4_direct_employee_cost: 'direct_employees_cost',
  oh_5_direct_expenses: 'direct_expenses',
  oh_6_consumable_stores_spares: 'consumable_stores_spares',
  oh_7_repair_maintenance: 'repairs_maintenance',
  oh_8_quality_control_expenses: 'quality_control_expenses',
  oh_9_research_development: 'r_and_d_expenses',
  oh_10_technical_knowhow_royalty: 'technical_know_how_fee_royalty',
  oh_11_depreciation_amortization: 'depreciation_amortization',
  oh_12_other_production_overheads: 'other_production_overheads',
  oh_13_industry_specific_operating_expenses: 'industry_specific_expenses',
  oh_14_total_1_to_13: 'total_1_to_13',
  oh_15_increase_decrease_wip: 'increase_decrease_wip',
  oh_16_credits_for_recoveries: 'credits_recoveries',
  oh_17_primary_packing_cost: 'primary_packing_cost',
  oh_18_cost_of_production_operations: 'cost_of_production_operations',
  oh_19_cost_of_finished_goods_purchased: 'cost_of_finished_goods_purchased',
  oh_20_total_cost_of_production_purchase: 'total_cost_of_production_purchases',
  oh_21_increase_decrease_finished_goods_stock: 'increase_decrease_stock_finished_goods',
  oh_22_self_captive_consumption: 'self_captive_consumption',
  oh_23_other_adjustment: 'other_adjustments',
  oh_24_cost_production_operation_of_product_sold: 'cost_of_production_operations_sold',
  oh_25_administrative_overheads: 'administrative_overheads',
  oh_26_secondary_packing_cost: 'secondary_packing_cost',
  oh_27_selling_distribution_overheads: 'selling_distribution_overheads',
  oh_28_cost_of_sales_before_finance_charges: 'cost_of_sales_before_finance_charges',
  oh_29_finance_cost: 'finance_cost',
  oh_30_cost_of_sales: 'cost_of_sales',
  oh_31_net_sales_realization: 'net_sales_realization',
  oh_32_margin: 'margin',
}

/**
 * Fetch absorption cost statement data for a specific item code.
 * Accepts explicit period/location/financial_reporting params so the caller
 * can fetch CY and PY data separately.
 * Returns a Record mapping PartB2 cost_statement keys to their amount values,
 * or null if no data found.
 */
export const getAbsorptionCostStatement = async (
  itemCode: string,
  filters: {
    location?: string
    period_from?: string
    period_to?: string
    financial_reporting?: string
  }
): Promise<Record<string, string> | null> => {
  const cin = getCin()
  if (!cin || !itemCode) return null

  const params = new URLSearchParams()
  if (filters.location) params.set('location', filters.location)
  if (filters.period_from) params.set('period_from', filters.period_from)
  if (filters.period_to) params.set('period_to', filters.period_to)
  if (filters.financial_reporting) params.set('financial_reporting', filters.financial_reporting)

  const query = params.toString() ? `?${params.toString()}` : ''
  const res = await fetch(`/users/get-absorption/${cin}/${query}`)
  if (!res.ok) return null

  const data = await res.json().catch(() => ({}))
  if (!data?.data || !Array.isArray(data.data)) return null

  const row = data.data.find(
    (r: any) => String(r.item_code || '').trim() === String(itemCode).trim()
  )
  if (!row) return null

  // Map oh_* fields to cost_statement keys
  const costData: Record<string, string> = {}
  for (const [ohKey, csKey] of Object.entries(OH_TO_COST_STATEMENT)) {
    costData[csKey] = String(row[ohKey] || '0')
  }

  return costData
}
