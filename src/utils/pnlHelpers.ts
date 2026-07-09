// Path: src/utils/pnlHelpers.ts
// ============================================================

import type { PNLRow } from '../types/pnl'
import { getFinancialYear } from './balanceSheetHelpers'

export { getFinancialYear }

// ── PNL Table Row Definitions ────────────────────────────────
export const PNL_ROWS: PNLRow[] = [
  { noteNo: '', label: 'I. Income', isHeader: true },
  { noteNo: 30, label: 'Revenue from operations', rowKey: 'revenue_from_operations' },
  { noteNo: 31, label: 'Other income', rowKey: 'other_income' },
  { noteNo: '', label: 'Total income', isBold: true, rowKey: 'total_income' },

  { noteNo: '', label: 'II. Expenses', isHeader: true },
  { noteNo: '', label: 'Cost of material consumed', rowKey: 'cost_of_material' },
  { noteNo: '', label: 'Purchases of stock-in-trade', rowKey: 'purchases_stock' },
  { noteNo: 32, label: 'Changes in inventories of finished goods, stock-in-trade and work-in-progress', rowKey: 'changes_inventories' },
  { noteNo: 33, label: 'Employee benefits expense', rowKey: 'employee_benefits' },
  { noteNo: 34, label: 'Finance costs', rowKey: 'finance_costs' },
  { noteNo: 35, label: 'Depreciation and amortisation expense', rowKey: 'depreciation' },
  { noteNo: 36, label: 'Other expenses ', rowKey: 'direct_expenses' },
  { noteNo: '', label: 'Total expenses', isBold: true, rowKey: 'total_expenses' },

  { noteNo: '', label: '3. LOSS BEFORE PRIOR PERIOD EXPENSES', isBold: true, rowKey: 'loss_before_prior' },
  { noteNo: '', label: '4. PRIOR PERIOD EXPENSES', isBold: true, rowKey: 'prior_period_expenses' },
  { noteNo: '', label: 'III. Profit before tax (I-II)', isBold: true, rowKey: 'profit_before_tax' },

  { noteNo: '', label: 'IV. Tax expense', isHeader: true },
  { noteNo: 37, label: 'Current tax', rowKey: 'current_tax' },
  { noteNo: '', label: 'MAT credit', rowKey: 'mat_credit' },
  { noteNo: 37, label: 'Deferred tax', rowKey: 'deferred_tax' },
  { noteNo: '', label: '', rowKey: 'tax_subtotal' },

  { noteNo: '', label: 'V. Profit for the year (III-IV)', isBold: true, rowKey: 'profit_for_year' },

  { noteNo: '', label: 'VI. Other comprehensive income', isHeader: true },
  { noteNo: '', label: '(i)', rowKey: 'oci_i' },
  { noteNo: '', label: '(ii)', rowKey: 'oci_ii' },
  { noteNo: '', label: 'Total other comprehensive income/ (loss)', isBold: true, rowKey: 'total_oci' },
  { noteNo: '', label: 'VII. Total comprehensive income for the year (V+VI)', isBold: true, rowKey: 'total_comprehensive' },
]

// ── Map GL Ledger data → PNL values ──────────────────────────
// glRow format: [glCode, glDesc, head1, head2, head3, head4, head5, amount, amount1]
type GLRow = string[]

// Helper to check if a row matches a keyword in any head column or description
const matchesKeyword = (row: GLRow, keyword: string, headCols: number[] = [2, 3, 4, 5, 6]): boolean => {
  const keywordLower = keyword.toLowerCase()
  // Check in head columns
  for (const col of headCols) {
    const val = (row[col] || '').toLowerCase().trim()
    if (val.includes(keywordLower)) return true
  }
  // Also check in GL description (column 1)
  const desc = (row[1] || '').toLowerCase().trim()
  if (desc.includes(keywordLower)) return true
  return false
}

// Helper to check if row matches any of multiple keywords
const matchesAnyKeyword = (row: GLRow, keywords: string[], headCols?: number[]): boolean => {
  return keywords.some(kw => matchesKeyword(row, kw, headCols))
}

// Helper to get combined text from head columns and description for matching
const getCombinedText = (row: GLRow): string => {
  return [row[1], row[2], row[3], row[4], row[5], row[6]]
    .filter(Boolean)
    .map(s => s.toLowerCase().trim())
    .join(' | ')
}

export const computePNLFromGL = (allData: GLRow[]): { curr: Record<string, string>; prev: Record<string, string> } => {
  const sum = (rows: GLRow[], col: number) =>
    rows.reduce((s, r) => s + (parseFloat(r[col] || '0') || 0), 0)

  const filter = (fn: (r: GLRow) => boolean) => allData.filter(fn)

  const fmt = (v: number) => v.toFixed(2)

  // Income categories - removed unused variables
  // Expense categories - removed unused variables
  // Tax categories - removed unused variables
  // Other Comprehensive Income - removed unused variables

   const build = (col: number) => {
     console.log(`Building P&L for column ${col}`)
     
     // Debug: Show sample GL rows to understand data structure
     console.log('Sample GL rows:', allData.slice(0, 5).map(r => ({
       glCode: r[0], glDesc: r[1], head1: r[2], head2: r[3], head3: r[4], head4: r[5], head5: r[6],
       amount: r[7], amount1: r[8]
     })))

     // Debug: Check all head values in the data
     const uniqueHead1 = [...new Set(allData.map(r => r[2]))]
     const uniqueHead2 = [...new Set(allData.map(r => r[3]))]
     const uniqueHead3 = [...new Set(allData.map(r => r[4]))]
     console.log('Unique head1 values:', uniqueHead1)
     console.log('Unique head2 values:', uniqueHead2)
     console.log('Unique head3 values:', uniqueHead3)

     // Debug: Show all head values to understand the data structure better
     console.log('All head values in data:')
     allData.forEach((r, i) => {
       if (i < 10) {
         console.log(`Row ${i}: head1="${r[2]}", head2="${r[3]}", head3="${r[4]}"`)
       }
     })

     // Debug: Search for specific keywords in all head columns to understand the data structure
     console.log('Searching for specific keywords in all head columns:')
     
     // Search for revenue-related keywords
     const revenueKeywords = ['revenue', 'sales', 'turnover', 'income']
     revenueKeywords.forEach(keyword => {
       const matches = allData.filter(r => 
         (r[2] || '').toLowerCase().includes(keyword) ||
         (r[3] || '').toLowerCase().includes(keyword) ||
         (r[4] || '').toLowerCase().includes(keyword)
       )
       console.log(`"${keyword}" found in ${matches.length} rows`)
       if (matches.length > 0) {
         console.log(`Sample "${keyword}" rows:`, matches.slice(0, 3).map(r => ({
           glCode: r[0], glDesc: r[1], head1: r[2], head2: r[3], head3: r[4]
         })))
       }
     })

     // Search for expense-related keywords
     const expenseKeywords = ['expense', 'cost', 'material', 'purchase', 'employee', 'salary', 'finance', 'interest', 'depreciation']
     expenseKeywords.forEach(keyword => {
       const matches = allData.filter(r => 
         (r[2] || '').toLowerCase().includes(keyword) ||
         (r[3] || '').toLowerCase().includes(keyword) ||
         (r[4] || '').toLowerCase().includes(keyword)
       )
       console.log(`"${keyword}" found in ${matches.length} rows`)
     })

     // Debug: Search for specific GL descriptions that might contain income/expense information
     console.log('Searching for income/expense in GL descriptions:')
     
     // Search for revenue-related descriptions
     const revenueDescMatches = allData.filter(r => 
       (r[1] || '').toLowerCase().includes('revenue') ||
       (r[1] || '').toLowerCase().includes('sales') ||
       (r[1] || '').toLowerCase().includes('turnover') ||
       (r[1] || '').toLowerCase().includes('income')
     )
     console.log(`Revenue-related descriptions found: ${revenueDescMatches.length}`)
     if (revenueDescMatches.length > 0) {
       console.log('Sample revenue descriptions:', revenueDescMatches.slice(0, 3).map(r => ({
         glCode: r[0], glDesc: r[1], head1: r[2], head2: r[3], head3: r[4]
       })))
     }

     // Search for expense-related descriptions
     const expenseDescMatches = allData.filter(r => 
       (r[1] || '').toLowerCase().includes('expense') ||
       (r[1] || '').toLowerCase().includes('cost') ||
       (r[1] || '').toLowerCase().includes('material') ||
       (r[1] || '').toLowerCase().includes('purchase') ||
       (r[1] || '').toLowerCase().includes('employee') ||
       (r[1] || '').toLowerCase().includes('salary') ||
       (r[1] || '').toLowerCase().includes('finance') ||
       (r[1] || '').toLowerCase().includes('interest') ||
       (r[1] || '').toLowerCase().includes('depreciation')
     )
     console.log(`Expense-related descriptions found: ${expenseDescMatches.length}`)

     // Helper to get absolute sum (expenses shown as positive)
     const absSum = (rows: GLRow[], c: number) =>
       Math.abs(sum(rows, c))

     // Look for income/expense in any head column AND description
     // Use the new matchesKeyword helper which checks all head columns + description
     const incomeRows   = filter(r => matchesKeyword(r, 'income'))
     
     const revOpsRows   = filter(r => matchesKeyword(r, 'revenue') || matchesKeyword(r, 'sales') || matchesKeyword(r, 'turnover'))
     
      // Other income = income rows that are NOT revenue/operations related and NOT tax-related
      const otherIncRows = incomeRows.filter(r => 
        !revOpsRows.includes(r) && !matchesKeyword(r, 'tax')
      )

     console.log('Income rows found (any head):', incomeRows.length)
     console.log('Revenue rows found (any head):', revOpsRows.length)
     console.log('Other income rows found:', otherIncRows.length)

     // Debug: Show matching income rows
     if (incomeRows.length > 0) {
       console.log('Sample income rows:', incomeRows.slice(0, 3).map(r => ({
         glCode: r[0], glDesc: r[1], head1: r[2], head2: r[3], head3: r[4], head4: r[5], head5: r[6],
         amount: r[7], amount1: r[8]
       })))
     } else {
       // If no income rows found, show some sample rows to understand the structure
       console.log('No income rows found. Sample rows:')
       allData.slice(0, 10).forEach((r, i) => {
         console.log(`Row ${i}: glCode="${r[0]}", glDesc="${r[1]}", head1="${r[2]}", head2="${r[3]}", head3="${r[4]}", amount="${r[7]}", amount1="${r[8]}"`)
       })
     }

     // For expenses, look in any head column AND description using the new helper
     const materialRows  = filter(r => matchesKeyword(r, 'material') || matchesKeyword(r, 'raw material'))
     const purchaseRows  = filter(r => matchesKeyword(r, 'purchase') || matchesKeyword(r, 'purchases'))
     const inventoryRows = filter(r => matchesKeyword(r, 'inventor') || matchesKeyword(r, 'stock-in-trade') || matchesKeyword(r, 'stock in trade') || matchesKeyword(r, 'work-in-progress') || matchesKeyword(r, 'work in progress') || matchesKeyword(r, 'wip'))
     const employeeRows  = filter(r => matchesKeyword(r, 'employee') || matchesKeyword(r, 'salary') || matchesKeyword(r, 'salaries') || matchesKeyword(r, 'staff') || matchesKeyword(r, 'wages') || matchesKeyword(r, 'benefits'))
     const financeRows   = filter(r => matchesKeyword(r, 'finance') || matchesKeyword(r, 'interest') || matchesKeyword(r, 'borrowing'))
     const deprRows      = filter(r => matchesKeyword(r, 'depreciation') || matchesKeyword(r, 'amortisation') || matchesKeyword(r, 'amortization'))
     
     const otherExpRows  = filter(r => matchesKeyword(r, 'expense') || matchesKeyword(r, 'cost') || matchesKeyword(r, 'charges'))
     
     // Remove specific expense categories from other expenses
     const otherExpRowsFiltered = otherExpRows.filter(r => 
       !materialRows.includes(r) && !purchaseRows.includes(r) && !inventoryRows.includes(r) &&
       !employeeRows.includes(r) && !financeRows.includes(r) && !deprRows.includes(r)
     )

     const currTaxRows   = filter(r => matchesKeyword(r, 'tax') && !matchesKeyword(r, 'deferred'))
     const matRows       = filter(r => matchesKeyword(r, 'mat credit') || matchesKeyword(r, 'mat'))
     const deferredRows  = filter(r => matchesKeyword(r, 'deferred tax'))
     
     const oci1Rows      = filter(r => matchesKeyword(r, 'other comprehensive'))
     const oci2Rows      = filter(r => matchesKeyword(r, 'other comprehensive'))

     console.log('Expense rows found:', otherExpRowsFiltered.length)
     console.log('Material rows found:', materialRows.length)
     console.log('Employee rows found:', employeeRows.length)
     console.log('Finance rows found:', financeRows.length)
     console.log('Depreciation rows found:', deprRows.length)
     console.log('Tax rows found:', currTaxRows.length)

     // Debug: Show which column is being used for calculations
     console.log(`Calculating P&L using column ${col} (0-indexed)`)
     console.log('Column mapping: [0:gl_code, 1:gl_description, 2:head1, 3:head2, 4:head3, 5:head4, 6:head5, 7:amount, 8:amount1]')
     console.log(`Column ${col} corresponds to: ${col === 7 ? 'amount (current period)' : col === 8 ? 'amount1 (previous period)' : 'unknown'}`)

       // Calculate values: all line items as absolute (positive) for P&L display
       const revOps  = absSum(revOpsRows, col)                    // Revenue (absolute)
       const other   = absSum(otherIncRows, col)                 // Other income (absolute)
       const totalInc = revOps + other                            // Total income = revenue + other
      const mat     = absSum(materialRows, col)              // Cost of material (convert negative to positive)
      const pur     = absSum(purchaseRows, col)               // Purchases (convert negative to positive)
      const inv     = absSum(inventoryRows, col)              // Inventory changes (convert negative to positive)
      const emp     = absSum(employeeRows, col)               // Employee benefits (convert negative to positive)
      const fin     = absSum(financeRows, col)                // Finance costs (convert negative to positive)
      const dep     = absSum(deprRows, col)                   // Depreciation (convert negative to positive)
      const otherExp = absSum(otherExpRowsFiltered, col)      // Other expenses (convert negative to positive)
      const totalExp = mat + pur + inv + emp + fin + dep + otherExp  // Total expenses (all positive)
      const profitBT = totalInc - totalExp                    // Profit before tax
      const curTax  = absSum(currTaxRows, col)               // Current tax expense (convert negative to positive)
      const mat_c   = sum(matRows, col)                       // MAT credit (keep original sign, typically negative)
      const def     = sum(deferredRows, col)                  // Deferred tax (keep original sign)
      const totalTax = curTax + mat_c + def                   // Total tax (net of MAT credit and deferred)
      const profitFY = profitBT - totalTax                    // Profit for the year
      const oci1    = sum(oci1Rows, col)                      // OCI items (keep signed)
      const oci2    = sum(oci2Rows, col)                      // OCI items (keep signed)
      const totalOCI = oci1 + oci2                            // Total OCI (signed)
      const totalComp = profitFY + totalOCI                   // Total comprehensive income (signed)

    console.log('Computed values:', {
      revOps, other, totalInc, mat, pur, inv, emp, fin, dep, otherExp,
      totalExp, profitBT, curTax, mat_c, def, totalTax, profitFY, oci1, oci2, totalOCI, totalComp
    })

    return {
      revenue_from_operations: fmt(revOps),
      other_income: fmt(other),
      total_income: fmt(totalInc),
      cost_of_material: fmt(mat),
      purchases_stock: fmt(pur),
      changes_inventories: fmt(inv),
      employee_benefits: fmt(emp),
      finance_costs: fmt(fin),
      depreciation: fmt(dep),
      direct_expenses: fmt(otherExp),
      total_expenses: fmt(totalExp),
      loss_before_prior: '0.00',
      prior_period_expenses: '0.00',
      profit_before_tax: fmt(profitBT),
      current_tax: fmt(curTax),
      mat_credit: fmt(mat_c),
      deferred_tax: fmt(def),
      tax_subtotal: fmt(totalTax),
      profit_for_year: fmt(profitFY),
      oci_i: fmt(oci1),
      oci_ii: fmt(oci2),
      total_oci: fmt(totalOCI),
      total_comprehensive: fmt(totalComp),
    }
  }

  return { curr: build(7), prev: build(8) }
}