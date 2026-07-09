// Path: src/utils/glLedgerHelpers.ts
// ============================================================

import type { GLRow, HeadingHierarchy } from '../types/glLedger'

export const STORAGE_KEY = 'heading_table_data'

// ── localStorage helpers ─────────────────────────────────────
export const loadFromStorage = (): GLRow[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export const saveToStorage = (data: GLRow[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    console.warn('localStorage save failed')
  }
}

// ── Heading Hierarchy ────────────────────────────────────────
export const headingHierarchy: HeadingHierarchy = {
  Assets: {
    'Current Assets': {
      Inventories: ['Raw Materials', 'Work-in-Progress', 'Finished Goods', 'Stores & Spares', 'Loose Tools', 'Packing Materials'],
      'Trade Receivables': ['Trade Receivables - More than 6 months', 'Trade Receivables - Less than 6 months'],
      'Cash & Cash Equivalents': ['Cash in Hand', 'Bank Balances - Current Account', 'Bank Balances - Cash Credit'],
      'Other Bank Balances': ['Bank Balances - Fixed Deposit', 'Unpaid Dividend Account', 'Margin Money Deposit'],
      'Loans & Advances': ['Staff Loans', 'Advance to Vendors', 'Prepaid Expenses'],
      'Other Current Assests': ['GST Input Credit', 'TDS Receivable', 'Accrued Income'],
    },
    'Non Current Assets': {
      'Property, Plant & Equipment': ['Building', 'Plant & Machinery', 'Land - Freehold', 'Furniture & Fixtures', 'Office Equipment', 'Vehicles', 'Electrical Installations'],
      'Investment Property': ['Investment Property', 'Property Held for Investment', 'Investment Building', 'Investment Land'],
      'Captial work in progress': ['Captial work in progress-Building', 'Captial work in progress-Plant & Machinery', 'Captial work in progress-Others', 'Capital Work In Progress', 'CWIP'],
      'Intangible Assets': ['Computer Software', 'Goodwill', 'Patent & Trademark'],
      'Other Intangible Assets': ['Brand Value', 'Licenses', 'Franchise Rights', 'Copyright', 'Other Intangible Assets'],
      'Intangibles under Development': ['Intangibles under Development', 'Intangible Assets Under Development'],
      'Financial Assets': ['Security Deposits', 'Long Term Loans', 'Non Current Investments', 'Long Term Investments'],
      'Other Financial Assets': ['Other Financial Assets', 'Security Deposit', 'Security Deposits', 'Deposit with Government', 'Other Deposits', 'Interest Receivable'],
      'Income Tax Assets (Net)': ['Income Tax Refund', 'Income Tax Receivable', 'TDS Receivable', 'Advance Tax', 'Advance Income Tax', 'Income Tax Assets', 'Income Tax Assets (Net)'],
      'Deferred Tax Assets': ['Deferred Tax Assets'],
      'Other Non Current Assets': ['Long Term Periodic Expenses', 'Capital Advances', 'Other Long Term Receivables'],
    },
  },
  'Non Current Liabilities': {
    'Lease Liabilities': { 'Lease Liabilities': ['Lease Liability', 'Lease Liabilities', 'Long Term Lease Liability', 'Non Current Lease Liability', 'Lease Obligation'] },
    'Other Financial Liabilities': { 'Other Financial Liabilities': ['Other Financial Liabilities', 'Long Term Financial Liabilities', 'Interest Payable Long Term', 'Long Term Interest Payable', 'Long Term Loan Liability'] },
    Provisions: { Provisions: ['Provision for Gratuity', 'Provision for Employee Benefits', 'Provision for Leave Encashment', 'Provision for Expenses', 'Provision for Income Tax', 'Provision for Bonus'] },
    'Other Non Current Liabilities': { 'Other Non Current Liabilities': ['Deferred Income', 'Long Term Advances', 'Long Term Payables', 'Other Non Current Liabilities', 'Other Long Term Liabilities'] },
  },
  Liabilities: {
    'Long-Term Liabilities': {
      'Secured Loans': ['Term Loan from Bank - Secured', 'Vehicle Loan - Secured'],
      'Unsecured Loans': ['Term Loan from Bank - Unsecured', 'Inter Corporate Loan - Unsecured'],
      'Lease Liabilities': ['Lease Liabilities - Property', 'Lease Liabilities - Equipment', 'Lease Liabilities - Vehicle'],
      'Deffered Tax': ['Deffered Tax Liability'],
      'Other Long-Term Liabilities': ['Long Term Advances from Customers'],
      Provisions: ['Provision for Employee Benefits - Gratuity'],
    },
    'Current Liabilities': {
      Borrowings: ['Cash Credit From Bank', 'Bank Overdraft', 'Short Term Loan from Directors'],
      'Lease Liabilities': ['Lease Liability', 'Lease Liabilities', 'Current Lease Liability', 'Lease Payable', 'Lease Obligation'],
      'Trade Payables': ['Trade Payables - Micro & Small Enterprises', 'Trade Payables - Others'],
      'Total outstanding dues of micro enterprises and small enterprises': ['MSME Dues', 'Micro Enterprises Dues', 'Small Enterprises Dues', 'MSME Payable', 'MSME Payables', 'Micro and Small Enterprises', 'Total outstanding dues of micro enterprises and small enterprises'],
      'Total outstanding dues of creditors other than micro enterprises and small enterprises': ['Other Creditors', 'Trade Payables Other', 'Creditors other than MSME', 'Other Trade Payables', 'Total outstanding dues of creditors other than micro enterprises and small enterprises'],
      'Other Financial Liabilities': ['Interest Payable', 'Finance Charges Payable', 'Other Financial Liabilities', 'Accrued Interest', 'Financial Liability'],
      'Statutory Dues': ['GST Payable', 'TDS Payable'],
      'Other Current Liabilities': ['Advance from Customers', 'Salary Payable', 'Accrued Expenses'],
      Provisions: ['Provision for Bonus', 'Provision for Income Tax'],
    },
  },
  Equity: {
    Equity: { 'Share Capital': ['Equity Share Capital', 'Preference Share Capital'] },
    'Other Equity': {
      'Securities Premium': ['Securities Premium Account'],
      'Capital Reserves': ['Capital Reserve', 'Capital Redemption Reserve', 'Debenture Redemption Reserve'],
      'Revaluation Reserves': ['Revaluation Reserve'],
      'General Reserves': ['General Reserve'],
      'Retained Earnings': ['Surplus in Statement of Profit & Loss'],
    },
  },
  Income: {
    'Revenue from Operations': {
      'Sale of Products': ['Domestic Sales - Finished Goods', 'Export Sales - Finished Goods', 'Scrap Sales', 'Service Income - AMC', 'Service Income - Consultancy'],
      'Other Operating Revenues': ['Job Work Income', 'Export Incentives', 'Processing Charges'],
    },
    'Other Income': {
      'Interest Income': ['Interest Income - Bank', 'Interest Income - Others'],
      'Dividend Income': ['Dividend Received'],
      'Non Operating Income': ['Rent Received', 'Profit on Sale of Fixed Assets', 'Miscellaneous Income', 'Recovery from Written off Debts'],
    },
  },
  Expenses: {
    'Cost of Materials': { 'Raw Materials': ['Raw Material Purchases - Domestic', 'Raw Material Purchases - Import', 'Packing Material'] },
    'Purchase of stock-in-Trade': { 'Finished Goods': ['Purchase - Finished Goods'], 'Trade Items': ['Purchase - Trade Goods'] },
    'Changes in Inventory': {
      'Raw Materials': ['Opening Stock - Raw Materials', 'Closing Stock - Raw Materials'],
      'Finished Goods': ['Opening Stock - Finished Goods', 'Closing Stock - Finished Goods'],
      'Work-in-Progress': ['Opening Stock - Work-in-Progress', 'Closing Stock - Work-in-Progress'],
    },
    'Employee Benefits Expense': {
      'Salaries & Wages': ['Salaries & Wages', 'Overtime'],
      Contribution: ['PF Contribution', 'ESI Contribution'],
      'Staff Welfare': ['Staff Welfare Expenses'],
      Bonus: ['Bonus & Incentives'],
    },
    'Finance Cost': {
      'Borrowing Costs': ['Interest - Term Loan', 'Interest - Cash Credit', 'Interest - Others'],
      Charges: ['Bank Charges', 'Loan Processing Charges'],
    },
    Depreciation: { Depreciation: ['Depreciation - Intangible Assets', 'Depreciation - Tangible Assets'] },
    'Other Expenses': {
      Manufacturing: ['Power & Fuel', 'Water Charges', 'Job Work Charges', 'Repair & Maintenance - Plant'],
      Admin: ['Office Expenses', 'Rent', 'Rates & Taxes', 'Printing & Stationery', 'Telephone & Internet', 'Legal & Professional Charges'],
      Selling: ['Advertisement & Sales Promotion', 'Freight Outward', 'Sales Commission', 'Warranty Expenses'],
      Misc: ['Bad Debts Written Off', 'Provision for Bad Debts', 'Loss on Sale of Fixed Assets', 'CSR Expenditure'],
    },
  },
  Tax: {
    'Income Tax': {
      'Current Tax': ['Current Tax Expense'],
      'MAT Credit': ['MAT Credit Entitlement'],
      'Deferred Tax': ['Deferred Tax Expense'],
    },
  },
  'Other Comprehensive Income': {
    'OCI Items': {
      '(i) Not reclassified to P&L': ['Remeasurement of Defined Benefit Plans', 'Fair Value Changes - Equity Instruments'],
      '(ii) Reclassified to P&L': ['Foreign Currency Translation', 'Debt Instruments through OCI'],
    },
  },
}

// ── Head1 → Head5 auto logic ─────────────────────────────────
export const getHead5 = (head1: string): string => {
  return ['Assets', 'Liabilities', 'Equity'].includes(head1) ? 'Balance Sheet' : 'Profit & Loss'
}

// ── Get Head2 options based on Head1 ─────────────────────────
export const getHead2Options = (head1: string): string[] => {
  const hierarchy = headingHierarchy[head1]
  if (!hierarchy) return []
  return Object.keys(hierarchy)
}

// ── Get Head2 from Head3 (reverse mapping) ─────────────────
export const getHead2FromHead3 = (head1: string, head3: string): string | null => {
  const hierarchy = headingHierarchy[head1]
  if (!hierarchy) return null
  for (const head2 of Object.keys(hierarchy)) {
    if (head3 in hierarchy[head2]) return head2
  }
  return null
}

// ── Reverse flow heads (Income, Expenses, Tax, Assets, Liabilities, Equity) ─
export const isReverseFlow = (head1: string): boolean => {
  return ['Assets', 'Liabilities', 'Income', 'Expenses', 'Tax'].includes(head1)
}

// ── Get Head3 options for reverse flow ──────────────────────
export const getReverseHead3Options = (head1: string): { head2: string; head3: string }[] => {
  const hierarchy = headingHierarchy[head1]
  if (!hierarchy) return []
  const options: { head2: string; head3: string }[] = []
  Object.keys(hierarchy).forEach(head2 => {
    Object.keys(hierarchy[head2]).forEach(head3 => {
      options.push({ head2, head3 })
    })
  })
  return options
}

// ── Get Head3 options for Equity reverse flow ────────────────
export const getEquityHead3Options = (): { head2: string; head3: string }[] => {
  const eq = headingHierarchy['Equity']
  const options: { head2: string; head3: string }[] = []
  Object.keys(eq).forEach(head2 => {
    Object.keys(eq[head2]).forEach(head3 => {
      options.push({ head2, head3 })
    })
  })
  return options
}

// ── Get Head4 options ────────────────────────────────────────
export const getHead4Options = (head1: string, head2: string, head3: string): string[] => {
  try {
    return (headingHierarchy[head1]?.[head2]?.[head3] as string[]) || []
  } catch {
    return []
  }
}

// ── CSV helpers ──────────────────────────────────────────────
const REQUIRED_HEADERS = ['gl code', 'gl description', 'head1', 'head2', 'head3', 'head4', 'head5', 'amount', 'amount1']
const REQUIRED_HEADERS_MINIMAL = ['gl code', 'gl description', 'head1', 'head2', 'head3', 'head4', 'amount', 'amount1']

const cleanText = (v: string | undefined): string =>
  (v || '').replace(/^"+|"+$/g, '').replace(/^'+|'+$/g, '').trim()

const cleanAmount = (v: string | undefined): string => {
  if (!v) return '0.00'
  let s = v.replace(/,/g, '').trim()
  // Empty or just whitespace → 0
  if (!s) return '0.00'
  // Bare "-" with no digits → 0
  if (s === '-') return '0.00'
  // (value) format → negative
  if (s.startsWith('(') && s.endsWith(')')) {
    const inner = s.slice(1, -1).trim()
    // Empty brackets "()" → 0
    if (!inner) return '0.00'
    s = '-' + inner
  }
  const num = parseFloat(s)
  return isNaN(num) ? '0.00' : num.toFixed(2)
}

export const parseCSV = (text: string): { data: GLRow[]; error: string | null } => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let insideQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const next = text[i + 1]
    if (char === '"' && next === '"') { cell += '"'; i++ }
    else if (char === '"') insideQuotes = !insideQuotes
    else if (char === ',' && !insideQuotes) { row.push(cell); cell = '' }
    else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (cell || row.length) { row.push(cell); rows.push(row) }
      row = []; cell = ''
    } else cell += char
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }

  if (!rows.length) return { data: [], error: 'Empty file' }

  // Header validation
  const headers = rows[0]
  const headersClean = headers.map(h => cleanText(h).toLowerCase())
  const hasHead5 = headersClean.includes('head5')
  
  const required = ['gl code', 'gl description', 'head1', 'head2', 'head3', 'head4', 'amount', 'amount1']
  const missing = required.filter(h => !headersClean.includes(h))
  if (missing.length > 0) {
    return { data: [], error: `❌ CSV heading match nahi kar rahi.\nMissing: ${missing.join(', ')}` }
  }

  const errors: string[] = []
  // Key = "glCode|head1" — duplicate only if BOTH gl code AND head1 are same
  const compositeKeyCount: Record<string, number> = {}
  const newData: GLRow[] = []

  rows.forEach((c, index) => {
    if (index === 0) return
    const colCount = hasHead5 ? 9 : 8
    while (c.length < colCount) c.push('')

    const glCode = cleanText(c[0]).replace(/[^a-zA-Z0-9]/g, '')
    const glDesc = cleanText(c[1])
    const amountRaw = cleanText(c[hasHead5 ? 7 : 6])
    const amount1Raw = cleanText(c[hasHead5 ? 8 : 7])

    if (glDesc && !isNaN(Number(glDesc))) { errors.push(`Row ${index + 1}: GL Description invalid`); return }

    // Normalize amount for validation:
    //  - Remove commas
    //  - (value) → -value  (accounting negative format)
    //  - Bare "-" or empty → "0"
    let testAmt = amountRaw.replace(/,/g, '').trim()
    if (testAmt.startsWith('(') && testAmt.endsWith(')')) {
      const inner = testAmt.slice(1, -1).trim()
      testAmt = inner ? '-' + inner : '0'
    }
    if (testAmt === '' || testAmt === '-') testAmt = '0'
    if (!/^-?\d+(\.\d+)?$/.test(testAmt)) { errors.push(`Row ${index + 1}: Amount invalid ("${amountRaw}")`); return }

    const head1Raw = cleanText(c[2])
    const head1Clean = head1Raw.charAt(0).toUpperCase() + head1Raw.slice(1).toLowerCase()
    const head5FromCSV = hasHead5 ? cleanText(c[6]) : ''
    const head5Final = head5FromCSV ? head5FromCSV.toUpperCase() : getHead5(head1Clean)

    // Composite key: GL Code + Head1
    // Only track duplicates when GL Code is present — empty GL Code rows are always allowed
    if (glCode) {
      const compositeKey = `${glCode}|${head1Clean}`
      compositeKeyCount[compositeKey] = (compositeKeyCount[compositeKey] || 0) + 1
    }

    newData.push({
      glCode, glDescription: glDesc,
      head1: head1Clean, head2: cleanText(c[3]),
      head3: cleanText(c[4]), head4: cleanText(c[5]),
      head5: head5Final,
      amount: cleanAmount(amountRaw),
      amount1: cleanAmount(amount1Raw),
    })
  })

  // Find duplicate composite keys (same GL Code + same Head1)
  const duplicateKeys = Object.entries(compositeKeyCount)
    .filter(([, count]) => count > 1)
    .map(([key]) => {
      const [code, head1] = key.split('|')
      return `${code} (Head1: ${head1})`
    })

  if (duplicateKeys.length) {
    return {
      data: [],
      error: `❌ Duplicate entries found (same GL Code + same Head1):\n${duplicateKeys.join('\n')}\n\nNote: Same GL Code with different Head1 is allowed.`
    }
  }

  if (errors.length) return { data: [], error: errors.join('\n') }

  return { data: newData, error: null }
}

// ── Export CSV ───────────────────────────────────────────────
export const exportToCSV = (data: GLRow[]) => {
  const rows = [
    ['GL Code', 'GL Description', 'Head1', 'Head2', 'Head3', 'Head4', 'Head5', 'Amount', 'Amount1'],
    ...data.map(r => [`"${r.glCode}"`, `"${r.glDescription}"`, `"${r.head1}"`, `"${r.head2}"`, `"${r.head3}"`, `"${r.head4}"`, `"${r.head5}"`, `"${r.amount}"`, `"${r.amount1}"`]),
  ]
  const csv = rows.map(r => r.join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = 'heading.csv'
  a.click()
}