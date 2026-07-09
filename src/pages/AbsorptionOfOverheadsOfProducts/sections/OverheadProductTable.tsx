import React, { useMemo, useState, useEffect } from 'react'
import { fetchCostSummary } from '../../../services/costSummary'
import { saveAbsorption } from '../../../services/absorption'
import { getInventoryManagement } from '../../../services/inventoryManagement'
import { getAbsorptionBase } from '../../../services/absorptionBase'

type Mode = 'create' | 'import'

type KeyedValues = Record<string, string>

const PAGE_SIZE = 50

const HEADERS = [
  'SR No.',
  'Item Code',
  'Item Description',
  'Item Category/Segment',
  'Item UOM',
  'Item HSN Code',
  'Opening QTY',
  'Opening Value',
  'Purchase QTY',
  'Puchase Value',
  'Production QTY',
  'Production Value',
  'Stock Transfer in QTY',
  'Stock Transfer in Value',
  'Captive QTY',
  'Captive Value',
  'Stock Transfer Out QTY',
  'Stock Transfer Out Value',
  'Other Adjustment QTY',
  'Other Adjustment Value',
  'Sales Domestic QTY',
  'Sales Domestic Value',
  'Sales Export QTY',
  'Sales Export Value',
  'Closing QTY',
  'Closing Value',
  'Check QTY',
  'Check Value',
  'Basis for Raw Material',
  'Basis for Labour / Employee',
  'Basis for Utility',
  'Basis For Overheads',
  'Basis for WIP',
  'Basis for Scrap',
  'Basis for Primary Packing',
  'Basis for Admin Corp',
  'Basis for S&D',
  'Basis for Interest',

  // Interest / Overheads breakdown (1..32)
  '1)Material Consumed(specify details as per Para 2A)',
  '2)Process material/ Chemicals',
  '3)Utilites(specify details as per 2B)',
  '4)Direct Employee Cost',
  '5)Direct Expenses',
  '6)Consumable Stores and Spares',
  '7)Repair and Maintenance',
  '8)Quality Control Expenses',
  '9)Reserach and Development Expenses',
  '10)Technical Know- how Fee / Royality',
  '11)Depereciation ? Amortization',
  '12)Other Production Overheads',
  '13)Industry Specifizc Operating Expenses(specify details as per Para 2C)',
  '14)Total (1 to 13)',
  '15)Increase / Decrease in Work-in-Progress',
  '16)Less: Credits for Recoveries. if any',
  '17)Primary Packing Cost',
  '18)Cost of Production/Operations(14 + 15 to 17)',
  '19)Cost of Finished Goods Purchased',
  '20)Total Cost of Production & Purchase(18+19)',
  '21)Increase/ Decrease in stock of Finished Goods',
  '22)Less: Self/Captive Consumption (incl. Samples etc)',
  '23)Other Adjustment(if any)',
  '24)Cost Production/Operation of Product Sold(20+21to23)',
  '25)Administrative Overheads',
  '26)Secondary Packing Cost',
  '27)Selling and Distribution Overheads',
  '28)Cost of Sales before Finance Charges(24 to 27)',
  '29)Finance Cost',
  '30)Cost of Sales (28 + 29)',
  '31)Net sales Realization (Net of  Taxes and duties)',
  '32)Margin [Profit /( Loss) as per Cost Account] (31-30)',
]

const headerToKey = (header: string): string | null => {
  const directMap: Record<string, string> = {
    'SR No.': 'srNo',

    'Item Code': 'item_code',
    'Item Description': 'item_description',
    'Item Category/Segment': 'item_category_segment',
    'Item UOM': 'item_uom',
    'Item HSN Code': 'item_hsn_code',

    'Opening QTY': 'opening_qty',
    'Opening Value': 'opening_value',
    'Purchase QTY': 'purchase_qty',
    'Puchase Value': 'purchase_value',
    'Production QTY': 'production_qty',
    'Production Value': 'production_value',

    'Stock Transfer in QTY': 'stock_transfer_in_qty',
    'Stock Transfer in Value': 'stock_transfer_in_value',
    'Captive QTY': 'captive_qty',
    'Captive Value': 'captive_value',

    'Stock Transfer Out QTY': 'stock_transfer_out_qty',
    'Stock Transfer Out Value': 'stock_transfer_out_value',

    'Other Adjustment QTY': 'other_adjustment_qty',
    'Other Adjustment Value': 'other_adjustment_value',

    'Sales Domestic QTY': 'sales_domestic_qty',
    'Sales Domestic Value': 'sales_domestic_value',
    'Sales Export QTY': 'sales_export_qty',
    'Sales Export Value': 'sales_export_value',

    'Closing QTY': 'closing_qty',
    'Closing Value': 'closing_value',

    'Check QTY': 'check_qty',
    'Check Value': 'check_value',

    'Basis for Raw Material': 'basis_raw_material',
    'Basis for Labour / Employee': 'basis_labour_employee',
    'Basis for Utility': 'basis_utility',
    'Basis For Overheads': 'basis_overheads',
    'Basis for WIP': 'basis_wip',
    'Basis for Scrap': 'basis_scrap',
    'Basis for Primary Packing': 'basis_primary_packing',
    'Basis for Admin Corp': 'basis_admin_corp',
    'Basis for S&D': 'basis_sd',
    'Basis for Interest': 'basis_interest',

    '1)Material Consumed(specify details as per Para 2A)': 'oh_1_material_consumed',
    '2)Process material/ Chemicals': 'oh_2_process_material',
    '3)Utilites(specify details as per 2B)': 'oh_3_utilities',
    '4)Direct Employee Cost': 'oh_4_direct_employee_cost',
    '5)Direct Expenses': 'oh_5_direct_expenses',
    '6)Consumable Stores and Spares': 'oh_6_consumable_stores_spares',
    '7)Repair and Maintenance': 'oh_7_repair_maintenance',
    '8)Quality Control Expenses': 'oh_8_quality_control_expenses',
    '9)Reserach and Development Expenses': 'oh_9_research_development',
    '10)Technical Know- how Fee / Royality': 'oh_10_technical_knowhow_royalty',
    '11)Depereciation ? Amortization': 'oh_11_depreciation_amortization',
    '12)Other Production Overheads': 'oh_12_other_production_overheads',
    '13)Industry Specifizc Operating Expenses(specify details as per Para 2C)': 'oh_13_industry_specific_operating_expenses',
    '14)Total (1 to 13)': 'oh_14_total_1_to_13',
    '15)Increase / Decrease in Work-in-Progress': 'oh_15_increase_decrease_wip',
    '16)Less: Credits for Recoveries. if any': 'oh_16_credits_for_recoveries',
    '17)Primary Packing Cost': 'oh_17_primary_packing_cost',
    '18)Cost of Production/Operations(14 + 15 to 17)': 'oh_18_cost_of_production_operations',
    '19)Cost of Finished Goods Purchased': 'oh_19_cost_of_finished_goods_purchased',
    '20)Total Cost of Production & Purchase(18+19)': 'oh_20_total_cost_of_production_purchase',
    '21)Increase/ Decrease in stock of Finished Goods': 'oh_21_increase_decrease_finished_goods_stock',
    '22)Less: Self/Captive Consumption (incl. Samples etc)': 'oh_22_self_captive_consumption',
    '23)Other Adjustment(if any)': 'oh_23_other_adjustment',
    '24)Cost Production/Operation of Product Sold(20+21to23)': 'oh_24_cost_production_operation_of_product_sold',
    '25)Administrative Overheads': 'oh_25_administrative_overheads',
    '26)Secondary Packing Cost': 'oh_26_secondary_packing_cost',
    '27)Selling and Distribution Overheads': 'oh_27_selling_distribution_overheads',
    '28)Cost of Sales before Finance Charges(24 to 27)': 'oh_28_cost_of_sales_before_finance_charges',
    '29)Finance Cost': 'oh_29_finance_cost',
    '30)Cost of Sales (28 + 29)': 'oh_30_cost_of_sales',
    '31)Net sales Realization (Net of  Taxes and duties)': 'oh_31_net_sales_realization',
    '32)Margin [Profit /( Loss) as per Cost Account] (31-30)': 'oh_32_margin',
  }

  return directMap[header] ?? null
}

const parseCsvLine = (line: string): string[] => {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }

  result.push(current)
  return result.map((s) => s.trim())
}

const makeBlankRow = (srNo: number): { id: string; values: KeyedValues } => ({
  id: `row_${srNo}`,
  values: {
    srNo: String(srNo),
  },
})

// Keys that should show totals in the footer row
const TOTAL_KEYS = new Set([
  'opening_qty', 'opening_value',
  'purchase_qty', 'purchase_value',
  'production_qty', 'production_value',
  'stock_transfer_in_qty', 'stock_transfer_in_value',
  'captive_qty', 'captive_value',
  'stock_transfer_out_qty', 'stock_transfer_out_value',
  'other_adjustment_qty', 'other_adjustment_value',
  'sales_domestic_qty', 'sales_domestic_value',
  'sales_export_qty', 'sales_export_value',
  'closing_qty', 'closing_value',
  'check_qty', 'check_value',
  'basis_raw_material', 'basis_labour_employee', 'basis_utility',
  'basis_overheads', 'basis_wip', 'basis_scrap',
  'basis_primary_packing', 'basis_admin_corp', 'basis_sd', 'basis_interest',
  'oh_1_material_consumed', 'oh_2_process_material', 'oh_3_utilities',
  'oh_4_direct_employee_cost', 'oh_5_direct_expenses',
  'oh_6_consumable_stores_spares', 'oh_7_repair_maintenance',
  'oh_8_quality_control_expenses', 'oh_9_research_development',
  'oh_10_technical_knowhow_royalty', 'oh_11_depreciation_amortization',
  'oh_12_other_production_overheads', 'oh_13_industry_specific_operating_expenses',
  'oh_14_total_1_to_13', 'oh_15_increase_decrease_wip',
  'oh_16_credits_for_recoveries', 'oh_17_primary_packing_cost',
  'oh_18_cost_of_production_operations', 'oh_19_cost_of_finished_goods_purchased',
  'oh_20_total_cost_of_production_purchase', 'oh_21_increase_decrease_finished_goods_stock',
  'oh_22_self_captive_consumption', 'oh_23_other_adjustment',
  'oh_24_cost_production_operation_of_product_sold', 'oh_25_administrative_overheads',
  'oh_26_secondary_packing_cost', 'oh_27_selling_distribution_overheads',
  'oh_28_cost_of_sales_before_finance_charges', 'oh_29_finance_cost',
  'oh_30_cost_of_sales', 'oh_31_net_sales_realization', 'oh_32_margin',
])

const computeTotals = (rows: { values: KeyedValues }[]): Record<string, number> => {
  // Use integer (paise) arithmetic to avoid floating-point accumulation drift
  const totalsPaise: Record<string, number> = {}
  TOTAL_KEYS.forEach((key) => {
    totalsPaise[key] = 0
  })
  rows.forEach((r) => {
    TOTAL_KEYS.forEach((key) => {
      const raw = (r.values[key] ?? '').replace(/,/g, '').trim()
      if (!raw || raw === '-') return
      const val = parseFloat(raw)
      if (isNaN(val)) return
      // Convert to paise (integer) to avoid fp drift
      totalsPaise[key] += Math.round(val * 100)
    })
  })
  // Convert back to rupees
  const totals: Record<string, number> = {}
  TOTAL_KEYS.forEach((key) => {
    totals[key] = totalsPaise[key] / 100
  })
  return totals
}

const calculateRowTotals = (values: KeyedValues): KeyedValues => {
  const newValues = { ...values }

  const keyMap: Record<number, string> = {
    1: 'oh_1_material_consumed',
    2: 'oh_2_process_material',
    3: 'oh_3_utilities',
    4: 'oh_4_direct_employee_cost',
    5: 'oh_5_direct_expenses',
    6: 'oh_6_consumable_stores_spares',
    7: 'oh_7_repair_maintenance',
    8: 'oh_8_quality_control_expenses',
    9: 'oh_9_research_development',
    10: 'oh_10_technical_knowhow_royalty',
    11: 'oh_11_depreciation_amortization',
    12: 'oh_12_other_production_overheads',
    13: 'oh_13_industry_specific_operating_expenses',
  }

  // 14) Total (1 to 13)
  let sum1_13 = 0
  for (let i = 1; i <= 13; i++) {
    const valKey = keyMap[i]
    const val = parseFloat((newValues[valKey] ?? '').replace(/,/g, '')) || 0
    sum1_13 += val
  }
  newValues['oh_14_total_1_to_13'] = sum1_13.toFixed(2)

  // 18) Cost of Production/Operations (14 + 15 to 17)
  const val14 = sum1_13
  const val15 = parseFloat((newValues['oh_15_increase_decrease_wip'] ?? '').replace(/,/g, '')) || 0
  const val16 = parseFloat((newValues['oh_16_credits_for_recoveries'] ?? '').replace(/,/g, '')) || 0
  const val17 = parseFloat((newValues['oh_17_primary_packing_cost'] ?? '').replace(/,/g, '')) || 0
  const val18 = val14 + val15 - val16 + val17
  newValues['oh_18_cost_of_production_operations'] = val18.toFixed(2)

  // 20) Total Cost of Production & Purchase (18 + 19)
  const val19 = parseFloat((newValues['oh_19_cost_of_finished_goods_purchased'] ?? '').replace(/,/g, '')) || 0
  const val20 = val18 + val19
  newValues['oh_20_total_cost_of_production_purchase'] = val20.toFixed(2)

  // 24) Cost Production/Operation of Product Sold (20 + 21 to 23)
  const val21 = parseFloat((newValues['oh_21_increase_decrease_finished_goods_stock'] ?? '').replace(/,/g, '')) || 0
  const val22 = parseFloat((newValues['oh_22_self_captive_consumption'] ?? '').replace(/,/g, '')) || 0
  const val23 = parseFloat((newValues['oh_23_other_adjustment'] ?? '').replace(/,/g, '')) || 0
  const val24 = val20 + val21 - val22 + val23
  newValues['oh_24_cost_production_operation_of_product_sold'] = val24.toFixed(2)

  // 28) Cost of Sales before Finance Charges (24 to 27)
  const val25 = parseFloat((newValues['oh_25_administrative_overheads'] ?? '').replace(/,/g, '')) || 0
  const val26 = parseFloat((newValues['oh_26_secondary_packing_cost'] ?? '').replace(/,/g, '')) || 0
  const val27 = parseFloat((newValues['oh_27_selling_distribution_overheads'] ?? '').replace(/,/g, '')) || 0
  const val28 = val24 + val25 + val26 + val27
  newValues['oh_28_cost_of_sales_before_finance_charges'] = val28.toFixed(2)

  // 30) Cost of Sales (28 + 29)
  const val29 = parseFloat((newValues['oh_29_finance_cost'] ?? '').replace(/,/g, '')) || 0
  const val30 = val28 + val29
  newValues['oh_30_cost_of_sales'] = val30.toFixed(2)

  // 32) Margin (31 - 30)
  const val31 = parseFloat((newValues['oh_31_net_sales_realization'] ?? '').replace(/,/g, '')) || 0
  const val32 = val31 - val30
  newValues['oh_32_margin'] = val32.toFixed(2)

  return newValues
}

type OverheadDefinition = {
  key: string
  costGroupName: string
  basisKey: string
}

const OVERHEAD_DEFS: OverheadDefinition[] = [
  {
    key: 'oh_1_material_consumed',
    costGroupName: 'materials consumed',
    basisKey: 'basis_raw_material',
  },
  {
    key: 'oh_2_process_material',
    costGroupName: 'process materials or chemicals consumed',
    basisKey: 'basis_raw_material',
  },
  {
    key: 'oh_3_utilities',
    costGroupName: 'utilities consumed',
    basisKey: 'basis_utility',
  },
  {
    key: 'oh_4_direct_employee_cost',
    costGroupName: 'direct employees',
    basisKey: 'basis_labour_employee',
  },
  {
    key: 'oh_5_direct_expenses',
    costGroupName: 'direct expenses',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_6_consumable_stores_spares',
    costGroupName: 'stores and spares consumed',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_7_repair_maintenance',
    costGroupName: 'repairs and maintenance',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_8_quality_control_expenses',
    costGroupName: 'quality control',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_9_research_development',
    costGroupName: 'research and development',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_10_technical_knowhow_royalty',
    costGroupName: 'technical knowhow fee or royalty',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_11_depreciation_amortization',
    costGroupName: 'depreciation or amortization',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_12_other_production_overheads',
    costGroupName: 'other production overheads',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_13_industry_specific_operating_expenses',
    costGroupName: 'industry specific operating expenses',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_15_increase_decrease_wip',
    costGroupName: 'increase/decrease in work-in-progress',
    basisKey: 'basis_wip',
  },
  {
    key: 'oh_16_credits_for_recoveries',
    costGroupName: 'credits for recoveries',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_17_primary_packing_cost',
    costGroupName: 'primary packing',
    basisKey: 'basis_primary_packing',
  },
  {
    key: 'oh_19_cost_of_finished_goods_purchased',
    costGroupName: 'finished goods purchased',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_21_increase_decrease_finished_goods_stock',
    costGroupName: 'increase/decrease in finished goods',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_22_self_captive_consumption',
    costGroupName: 'self or captive consumption',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_23_other_adjustment',
    costGroupName: 'other adjustments',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_25_administrative_overheads',
    costGroupName: 'administrative overheads',
    basisKey: 'basis_admin_corp',
  },
  {
    key: 'oh_26_secondary_packing_cost',
    costGroupName: 'secondary packing',
    basisKey: 'basis_overheads',
  },
  {
    key: 'oh_27_selling_distribution_overheads',
    costGroupName: 'selling and distribution overheads',
    basisKey: 'basis_sd',
  },
  {
    key: 'oh_29_finance_cost',
    costGroupName: 'finance charges',
    basisKey: 'basis_interest',
  },
  {
    key: 'oh_31_net_sales_realization',
    costGroupName: 'net sales realisation',
    basisKey: 'basis_overheads',
  },
]

const allocateAllOverheads = async (
  inputRows: { id: string; values: KeyedValues }[]
): Promise<{ id: string; values: KeyedValues }[]> => {
  const costSummaryData = await fetchCostSummary()

  // Pre-fetch all available cost summary amounts
  const costGroupMap = new Map<string, number>()
  costSummaryData.forEach((r) => {
    costGroupMap.set(r.costGroup.toLowerCase().trim(), r.totalAmount || 0)
  })

  let currentRows = [...inputRows]

  for (const def of OVERHEAD_DEFS) {
    const totalAmount = costGroupMap.get(def.costGroupName) || 0
    if (totalAmount === 0) {
      console.warn(`⚠️ "${def.costGroupName}" total is zero or not found in Cost Summary. Setting all to 0.00.`)
      currentRows = currentRows.map((r) => ({
        ...r,
        values: {
          ...r.values,
          [def.key]: '0.00',
        },
      }))
      continue
    }

    // Determine basis values
    let totalBasis = 0
    const basisValues: number[] = []

    currentRows.forEach((r) => {
      let basisKeyToUse = def.basisKey
      const isNetSalesRealization = def.key === 'oh_31_net_sales_realization'

      if (def.key === 'oh_4_direct_employee_cost') {
        const primaryBasis = parseFloat((r.values['basis_labour_employee'] ?? '').replace(/,/g, '').trim()) || 0
        if (primaryBasis === 0) {
          basisKeyToUse = 'basis_overheads'
        }
      }

      let numVal = 0
      if (isNetSalesRealization) {
        const domestic = parseFloat((r.values['sales_domestic_value'] ?? '').replace(/,/g, '').trim()) || 0
        const exp = parseFloat((r.values['sales_export_value'] ?? '').replace(/,/g, '').trim()) || 0
        numVal = domestic + exp
      } else {
        const rawVal = (r.values[basisKeyToUse] ?? '').replace(/,/g, '').trim()
        numVal = parseFloat(rawVal) || 0
      }

      if (numVal !== 0) {
        basisValues.push(numVal)
        totalBasis += numVal
      } else {
        basisValues.push(0)
      }
    })

    if (totalBasis === 0) {
      console.warn(`⚠️ Total basis for "${def.key}" is zero. Setting all to 0.00.`)
      currentRows = currentRows.map((r) => ({
        ...r,
        values: {
          ...r.values,
          [def.key]: '0.00',
        },
      }))
      continue
    }

    // Largest remainder method to eliminate rounding discrepancies
    const totalPaise = Math.round(totalAmount * 100)
    const allocations = basisValues.map((basis) => {
      const exactPaise = (basis / totalBasis) * totalPaise
      return { floored: Math.floor(exactPaise), remainder: exactPaise - Math.floor(exactPaise) }
    })

    const flooredTotal = allocations.reduce((sum, a) => sum + a.floored, 0)
    let leftover = totalPaise - flooredTotal

    const indices = allocations
      .map((a, idx) => ({ idx, remainder: a.remainder }))
      .sort((a, b) => b.remainder - a.remainder)

    for (let i = 0; i < indices.length && leftover > 0; i++) {
      allocations[indices[i].idx].floored += 1
      leftover--
    }

    // Update the column values for currentRows
    currentRows = currentRows.map((r, idx) => {
      const allocatedRupees = allocations[idx].floored / 100
      return {
        ...r,
        values: {
          ...r.values,
          [def.key]: allocatedRupees.toFixed(2),
        },
      }
    })
  }

  // Calculate oh_14_total_1_to_13 and other formula columns for every row
  return currentRows.map((r) => ({
    ...r,
    values: calculateRowTotals(r.values),
  }))
}

export const OverheadProductTable: React.FC<{ mode: Mode }> = ({ mode }) => {
  const [rows, setRows] = useState(() => [makeBlankRow(1)])
  const [page, setPage] = useState(1)
  const [calcMessage, setCalcMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (mode === 'import') {
      const fetchAndMergeData = async () => {
        setCalcMessage('⏳ Fetching Inventory and Absorption Base data...')
        try {
          const inventory = await getInventoryManagement()
          const absorption = await getAbsorptionBase()

          if (!inventory || !inventory.length) {
            setCalcMessage('⚠️ No Inventory data found in the database.')
            return
          }
          if (!absorption || !absorption.length) {
            setCalcMessage('⚠️ No Absorption Base data found in the database.')
            return
          }

          const absorptionMap = new Map()
          absorption.forEach((item: Record<string, unknown>) => {
            const code = String(item.item_code || '').trim()
            if (code) absorptionMap.set(code, item)
          })

          const mergedRows = inventory.map((inv: Record<string, unknown>, idx: number) => {
            const code = String(inv.item_code || '').trim()
            const abs = (absorptionMap.get(code) as Record<string, unknown>) || {}
            
            const values: KeyedValues = { srNo: String(idx + 1) }
            
            Object.keys(inv).forEach(k => {
              if (k !== 'id' && k !== 'cin' && k !== 'location' && k !== 'period_from' && k !== 'period_to' && k !== 'financial_reporting') {
                 values[k] = String(inv[k] ?? '')
              }
            })
            Object.keys(abs).forEach(k => {
              if (k !== 'id' && k !== 'cin' && k !== 'location' && k !== 'period_from' && k !== 'period_to' && k !== 'financial_reporting') {
                 values[k] = String(abs[k] ?? '')
              }
            })

            return { id: `row_${idx + 1}`, values }
          })

          setRows(mergedRows)
          setCalcMessage('⏳ Data fetched successfully! Now allocating overheads...')

          try {
            const allocatedRows = await allocateAllOverheads(mergedRows)
            setRows(allocatedRows)
            setCalcMessage(`✅ Data fetched & auto-allocated ${allocatedRows.length} rows successfully!`)
          } catch (e) {
            setCalcMessage(`⚠️ Data fetched but auto-allocation failed: ${(e as Error).message}`)
          }
        } catch (error) {
          setCalcMessage(`⚠️ Failed to fetch data: ${(error as Error).message}`)
        }
      }
      fetchAndMergeData()
    }
  }, [mode])

  const columns = useMemo(() => HEADERS, [])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const currentRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Compute totals for footer row
  const totals = useMemo(() => computeTotals(rows), [rows])

  const updateRowValue = (rowId: string, key: string, value: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r
        const updatedValues = { ...r.values, [key]: value }
        return { ...r, values: calculateRowTotals(updatedValues) }
      })
    )
  }

  const handleAddRow = () => {
    setRows((prev) => [...prev, makeBlankRow(prev.length + 1)])
    setPage(Math.max(1, Math.ceil((rows.length + 1) / PAGE_SIZE)))
  }

  const handleExport = () => {
    const headerRow = HEADERS.join(',')

    const dataRows = rows.map((r) => {
      return HEADERS.map((h) => {
        const key = headerToKey(h)
        const val = key ? r.values[key] ?? '' : ''
        return `"${String(val).replace(/"/g, '""')}"`
      }).join(',')
    })

    const csv = [headerRow, ...dataRows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = 'overhead_products.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (file: File) => {
    setCalcMessage('')
    const text = await file.text()
    const lines = text.split(/\r?\n/).filter(Boolean)
    if (!lines.length) return

    // Use parseCsvLine for headers too (handles quoted headers correctly)
    const header = parseCsvLine(lines[0]).map((s) => s.replace(/^"|"$/g, '').trim())
    const headerIndex: Record<number, string> = {}

    header.forEach((h, idx) => {
      const key = headerToKey(h)
      if (key) headerIndex[idx] = key
    })

    const importedRows = lines.slice(1).map((line, i) => {
      const cols = parseCsvLine(line)
      const srNo = String(i + 1)
      const values: KeyedValues = { srNo }

      cols.forEach((cell, idx) => {
        const key = headerIndex[idx]
        if (key) values[key] = cell
      })

      return { id: `row_${i + 1}`, values }
    })

    // Auto-allocate all 13 overheads from Cost Summary
    try {
      const allocatedRows = await allocateAllOverheads(importedRows)
      setRows(allocatedRows)
      setCalcMessage(`✅ CSV imported (${allocatedRows.length} rows) & all 13 overhead categories automatically distributed from Cost Summary`)
    } catch (e) {
      // If allocation fails, still show the imported rows
      setRows(importedRows)
      setCalcMessage(`⚠️ CSV imported (${importedRows.length} rows) but auto-allocation failed: ${(e as Error).message}`)
    }
    setPage(1)
  }

  const handleSave = async () => {
    setSaveMessage('')
    setSaveError('')
    setSaving(true)

    try {
      await saveAbsorption(rows)
      setSaveMessage('✅ Absorption data saved successfully.')
    } catch (error) {
      setSaveError((error as Error)?.message || 'Failed to save absorption data.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Absorption Table</h2>
          <div className="text-xs text-gray-500 mt-1">Mode: {mode === 'create' ? 'Create' : 'Import'}</div>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {(mode === 'create' || mode === 'import') && (
            <>
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                id="overhead_import_csv"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleImportFile(f)
                }}
              />

              {mode === 'create' && (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('overhead_import_csv') as HTMLInputElement | null
                    el?.click()
                  }}
                  className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                >
                  ⬆ Import CSV
                </button>
              )}

              <button
                type="button"
                onClick={handleExport}
                className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600"
              >
                ⬇ Export CSV
              </button>
            </>
          )}
          <button
            onClick={handleAddRow}
            className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600"
          >
            ➕ Add Row
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? '⏳ Saving...' : '💾 Save to Database'}
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="mb-4 px-4 py-2 text-sm rounded bg-green-50 border border-green-200 text-green-800">
          {saveMessage}
        </div>
      )}
      {saveError && (
        <div className="mb-4 px-4 py-2 text-sm rounded bg-red-50 border border-red-200 text-red-800">
          {saveError}
        </div>
      )}
      {calcMessage && (
        <div className="mb-4 px-4 py-2 text-sm rounded bg-blue-50 border border-blue-200 text-blue-800">
          {calcMessage}
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50">
              {columns.map((h, idx) => (
                <th
                  key={idx}
                  className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold whitespace-nowrap min-w-[170px]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentRows.map((row) => (
              <tr key={row.id} className="border-b border-gray-100">
                <td className="border border-gray-200 px-1 py-1">
                  <input
                    className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none"
                    value={row.values.srNo ?? ''}
                    readOnly
                  />
                </td>

                {[
                  'item_code',
                  'item_description',
                  'item_category_segment',
                  'item_uom',
                  'item_hsn_code',
                  'opening_qty',
                  'opening_value',
                  'purchase_qty',
                  'purchase_value',
                  'production_qty',
                  'production_value',
                  'stock_transfer_in_qty',
                  'stock_transfer_in_value',
                  'captive_qty',
                  'captive_value',
                  'stock_transfer_out_qty',
                  'stock_transfer_out_value',
                  'other_adjustment_qty',
                  'other_adjustment_value',
                  'sales_domestic_qty',
                  'sales_domestic_value',
                  'sales_export_qty',
                  'sales_export_value',
                  'closing_qty',
                  'closing_value',
                  'check_qty',
                  'check_value',
                  'basis_raw_material',
                  'basis_labour_employee',
                  'basis_utility',
                  'basis_overheads',
                  'basis_wip',
                  'basis_scrap',
                  'basis_primary_packing',
                  'basis_admin_corp',
                  'basis_sd',
                  'basis_interest',
                  'oh_1_material_consumed',
                  'oh_2_process_material',
                  'oh_3_utilities',
                  'oh_4_direct_employee_cost',
                  'oh_5_direct_expenses',
                  'oh_6_consumable_stores_spares',
                  'oh_7_repair_maintenance',
                  'oh_8_quality_control_expenses',
                  'oh_9_research_development',
                  'oh_10_technical_knowhow_royalty',
                  'oh_11_depreciation_amortization',
                  'oh_12_other_production_overheads',
                  'oh_13_industry_specific_operating_expenses',
                  'oh_14_total_1_to_13',
                  'oh_15_increase_decrease_wip',
                  'oh_16_credits_for_recoveries',
                  'oh_17_primary_packing_cost',
                  'oh_18_cost_of_production_operations',
                  'oh_19_cost_of_finished_goods_purchased',
                  'oh_20_total_cost_of_production_purchase',
                  'oh_21_increase_decrease_finished_goods_stock',
                  'oh_22_self_captive_consumption',
                  'oh_23_other_adjustment',
                  'oh_24_cost_production_operation_of_product_sold',
                  'oh_25_administrative_overheads',
                  'oh_26_secondary_packing_cost',
                  'oh_27_selling_distribution_overheads',
                  'oh_28_cost_of_sales_before_finance_charges',
                  'oh_29_finance_cost',
                  'oh_30_cost_of_sales',
                  'oh_31_net_sales_realization',
                  'oh_32_margin',
                ].map((key) => (
                  <td key={key} className="border border-gray-200 px-1 py-1">
                    <input
                      className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none"
                      value={row.values[key] ?? ''}
                      onChange={(e) => updateRowValue(row.id, key, e.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
            {/* Total Row */}
            {rows.length > 0 && (
              <tr className="bg-blue-50 font-semibold border-t-2 border-blue-300">
                <td className="border border-gray-200 px-3 py-2 text-blue-700 font-bold whitespace-nowrap">
                  TOTAL
                </td>
                {[
                  'item_code', 'item_description', 'item_category_segment', 'item_uom', 'item_hsn_code',
                  'opening_qty', 'opening_value', 'purchase_qty', 'purchase_value',
                  'production_qty', 'production_value',
                  'stock_transfer_in_qty', 'stock_transfer_in_value',
                  'captive_qty', 'captive_value',
                  'stock_transfer_out_qty', 'stock_transfer_out_value',
                  'other_adjustment_qty', 'other_adjustment_value',
                  'sales_domestic_qty', 'sales_domestic_value',
                  'sales_export_qty', 'sales_export_value',
                  'closing_qty', 'closing_value',
                  'check_qty', 'check_value',
                  'basis_raw_material', 'basis_labour_employee', 'basis_utility',
                  'basis_overheads', 'basis_wip', 'basis_scrap',
                  'basis_primary_packing', 'basis_admin_corp', 'basis_sd', 'basis_interest',
                  'oh_1_material_consumed', 'oh_2_process_material', 'oh_3_utilities',
                  'oh_4_direct_employee_cost', 'oh_5_direct_expenses',
                  'oh_6_consumable_stores_spares', 'oh_7_repair_maintenance',
                  'oh_8_quality_control_expenses', 'oh_9_research_development',
                  'oh_10_technical_knowhow_royalty', 'oh_11_depreciation_amortization',
                  'oh_12_other_production_overheads', 'oh_13_industry_specific_operating_expenses',
                  'oh_14_total_1_to_13', 'oh_15_increase_decrease_wip',
                  'oh_16_credits_for_recoveries', 'oh_17_primary_packing_cost',
                  'oh_18_cost_of_production_operations', 'oh_19_cost_of_finished_goods_purchased',
                  'oh_20_total_cost_of_production_purchase', 'oh_21_increase_decrease_finished_goods_stock',
                  'oh_22_self_captive_consumption', 'oh_23_other_adjustment',
                  'oh_24_cost_production_operation_of_product_sold', 'oh_25_administrative_overheads',
                  'oh_26_secondary_packing_cost', 'oh_27_selling_distribution_overheads',
                  'oh_28_cost_of_sales_before_finance_charges', 'oh_29_finance_cost',
                  'oh_30_cost_of_sales', 'oh_31_net_sales_realization', 'oh_32_margin',
                ].map((key) => {
                  const val = totals[key]
                  return (
                    <td key={key} className="border border-gray-200 px-3 py-2 text-right text-blue-700 font-bold">
                      {val !== undefined && val !== 0
                        ? val.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
                        : '-'}
                    </td>
                  )
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-4 mt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage(1)}
            disabled={page <= 1}
            className={`px-3 py-2 text-sm rounded ${page <= 1 ? 'bg-gray-200 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            First
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className={`px-3 py-2 text-sm rounded ${page <= 1 ? 'bg-gray-200 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            Prev
          </button>
        </div>

        <div className="flex-1 text-center text-sm text-gray-700">
          page {page}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className={`px-3 py-2 text-sm rounded ${page >= totalPages ? 'bg-gray-200 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            Next
          </button>
          <button
            type="button"
            onClick={() => setPage(totalPages)}
            disabled={page >= totalPages}
            className={`px-3 py-2 text-sm rounded ${page >= totalPages ? 'bg-gray-200 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            Last
          </button>
        </div>
      </div>

    </div>
  )
}

