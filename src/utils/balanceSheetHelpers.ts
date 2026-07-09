// Path: src/utils/balanceSheetHelpers.ts
// ============================================================

export const formatDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

export const getHeaderDates = (periodTo: string) => {
  if (!periodTo) {
    const today = new Date()
    const year = today.getFullYear()
    const prev = new Date(`${year - 1}-03-31`)
    const curr = new Date(`${year}-03-30`)
    return { prevDate: formatDate(prev), currDate: formatDate(curr) }
  }
  const curr = new Date(periodTo)
  const prev = new Date(periodTo)
  prev.setFullYear(prev.getFullYear() - 1)
  return { prevDate: formatDate(prev), currDate: formatDate(curr) }
}

export const getFinancialYear = () => {
  const today = new Date()
  const month = today.getMonth() + 1
  const year = today.getFullYear()
  if (month >= 4) {
    return {
      from: `${year}-04-01`,
      to: `${year + 1}-03-31`,
    }
  }
  return {
    from: `${year - 1}-04-01`,
    to: `${year}-03-31`,
  }
}

// ── Balance Sheet computation from GL data ─────────────────────────────────
// glRow format: [glCode, glDesc, head1, head2, head3, head4, head5, amount, amount1]
type GLRow = string[]

// Normalize primary head1 values for flexible classification
const normalizeHead1 = (value: string): string => {
  const normalized = (value || '').toLowerCase()
  if (normalized.includes('asset')) return 'assets'
  if (normalized.includes('liabilit')) return 'liabilities'
  if (normalized.includes('equity')) return 'equity'
  return normalized
}

const parseNumericValue = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value === null || value === undefined || value === '') return 0

  const normalized = String(value)
    .trim()
    .replace(/[₹,\s]/g, '')

  if (!normalized) return 0

  const num = Number(normalized)
  return Number.isFinite(num) ? num : 0
}

const normalizeText = (value: string | undefined): string =>
  (value || '').toLowerCase().replace(/[_\s]+/g, ' ').trim()

// Helper to check if any head column (head1-head5) contains a keyword
const hasHeadKeyword = (row: GLRow, head1Keyword: string, categoryKeyword: string): boolean => {
  const head1 = normalizeHead1(row[2])
  if (head1 !== head1Keyword) return false

  const heads = [row[3], row[4], row[5], row[6]].map(h => normalizeText(h))
  return heads.some(h => h.includes(categoryKeyword))
}

const getSectionHint = (row: GLRow): { type: 'assets' | 'liabilities' | 'equity' | null; bucket: 'current' | 'noncurrent' | 'equity' | null } => {
  const head1 = normalizeHead1(row[2])
  const combined = [row[2], row[3], row[4], row[5], row[6]].map(normalizeText).join(' ')

  if (head1 === 'assets') {
    const isCurrent = /(current assets|current asset|inventor|trade receivable|cash|loans|other current|receivable|inventory|bank)/.test(combined)
    const isNonCurrent = /(non current assets|non-current assets|property|plant|equipment|right-of-use|capital work|investment property|goodwill|intangible|subsidiary|income tax|deferred tax|other non-current|long term|fixed asset|deposit)/.test(combined)
    if (isCurrent) return { type: 'assets', bucket: 'current' }
    if (isNonCurrent) return { type: 'assets', bucket: 'noncurrent' }
  }

  if (head1 === 'liabilities') {
    const isNonCurrent = /(non current liabilities|non-current liabilities|long term|deferred|other non-current|lease|bond|debenture|term loan)/.test(combined)
    const isCurrent = /(current liabilities|current liability|borrowings|trade payable|trade payables|micro|other creditors|other current|current tax|tax liabilities|statutory|payable|overdraft|creditor|short term|bank overdraft)/.test(combined)
    if (isNonCurrent) return { type: 'liabilities', bucket: 'noncurrent' }
    if (isCurrent || head1 === 'liabilities') return { type: 'liabilities', bucket: 'current' }
  }

  if (head1 === 'equity') return { type: 'equity', bucket: 'equity' }
  return { type: null, bucket: null }
}

export const computeBSFromGL = (allData: GLRow[]): { curr: Record<string, string>; prev: Record<string, string> } => {
  const fmt = (v: number) => v.toFixed(2)

  const build = (col: number) => {
    let ppe = 0
    let rightOfUse = 0
    let capitalWork = 0
    let investmentProperty = 0
    let goodwill = 0
    let otherIntangible = 0
    let intangibleUnderDev = 0
    let investmentSubsidiary = 0
    let otherFinancialAssetsNonCurrent = 0
    let incomeTaxAssets = 0
    let deferredTaxAssets = 0
    let otherNonCurrentAssets = 0

    let inventory = 0
    let tradeReceivables = 0
    let cashEquivalents = 0
    let loansCurrent = 0
    let otherFinancialAssetsCurrent = 0
    let otherCurrentAssets = 0

    let equityShareCapital = 0
    let otherEquity = 0

    let leaseLiabilitiesNonCurrent = 0
    let otherFinancialLiabilitiesNonCurrent = 0
    let provisionsNonCurrent = 0
    let otherNonCurrentLiabilities = 0

    let borrowingsCurrent = 0
    let leaseLiabilitiesCurrent = 0
    let duesMicro = 0
    let duesOther = 0
    let otherFinancialLiabilitiesCurrent = 0
    let otherCurrentLiabilities = 0
    let provisionsCurrent = 0
    let currentTaxLiabilities = 0

    allData.forEach(row => {
      const amount = parseNumericValue(row[col])
      if (!amount) return

      const section = getSectionHint(row)
      if (section?.type === 'assets' && section.bucket === 'noncurrent') {
        if (hasHeadKeyword(row, 'assets', 'property, plant') || hasHeadKeyword(row, 'assets', 'plant and equipment')) {
          ppe += amount
        } else if (hasHeadKeyword(row, 'assets', 'right-of-use') || hasHeadKeyword(row, 'assets', 'right of use')) {
          rightOfUse += amount
        } else if (hasHeadKeyword(row, 'assets', 'capital work')) {
          capitalWork += amount
        } else if (hasHeadKeyword(row, 'assets', 'investment property')) {
          investmentProperty += amount
        } else if (hasHeadKeyword(row, 'assets', 'goodwill')) {
          goodwill += amount
        } else if (hasHeadKeyword(row, 'assets', 'other intangible')) {
          otherIntangible += amount
        } else if (hasHeadKeyword(row, 'assets', 'under development')) {
          intangibleUnderDev += amount
        } else if (hasHeadKeyword(row, 'assets', 'subsidiary')) {
          investmentSubsidiary += amount
        } else if (hasHeadKeyword(row, 'assets', 'other financial')) {
          otherFinancialAssetsNonCurrent += amount
        } else if (hasHeadKeyword(row, 'assets', 'income tax')) {
          incomeTaxAssets += amount
        } else if (hasHeadKeyword(row, 'assets', 'deferred tax')) {
          deferredTaxAssets += amount
        } else {
          otherNonCurrentAssets += amount
        }
        return
      }

      if (section?.type === 'assets' && section.bucket === 'current') {
        if (hasHeadKeyword(row, 'assets', 'inventor')) {
          inventory += amount
        } else if (hasHeadKeyword(row, 'assets', 'trade receivable')) {
          tradeReceivables += amount
        } else if (hasHeadKeyword(row, 'assets', 'cash')) {
          cashEquivalents += amount
        } else if (hasHeadKeyword(row, 'assets', 'loans')) {
          loansCurrent += amount
        } else if (hasHeadKeyword(row, 'assets', 'other financial')) {
          otherFinancialAssetsCurrent += amount
        } else {
          otherCurrentAssets += amount
        }
        return
      }

      if (section?.type === 'equity') {
        if (hasHeadKeyword(row, 'equity', 'share capital')) {
          equityShareCapital += amount
        } else {
          otherEquity += amount
        }
        return
      }

      if (section?.type === 'liabilities' && section.bucket === 'noncurrent') {
        if (hasHeadKeyword(row, 'liabilities', 'lease')) {
          leaseLiabilitiesNonCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'other financial')) {
          otherFinancialLiabilitiesNonCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'provision')) {
          provisionsNonCurrent += amount
        } else {
          otherNonCurrentLiabilities += amount
        }
        return
      }

      if (section?.type === 'liabilities' && section.bucket === 'current') {
        if (hasHeadKeyword(row, 'liabilities', 'borrowing')) {
          borrowingsCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'lease')) {
          leaseLiabilitiesCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'micro') || hasHeadKeyword(row, 'liabilities', 'other creditors')) {
          if (hasHeadKeyword(row, 'liabilities', 'micro')) {
            duesMicro += amount
          } else {
            duesOther += amount
          }
        } else if (hasHeadKeyword(row, 'liabilities', 'other financial')) {
          otherFinancialLiabilitiesCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'provision')) {
          provisionsCurrent += amount
        } else if (hasHeadKeyword(row, 'liabilities', 'current tax') || hasHeadKeyword(row, 'liabilities', 'tax liabilities')) {
          currentTaxLiabilities += amount
        } else {
          otherCurrentLiabilities += amount
        }
      }
    })

    const totalNonCurrentAssets = ppe + rightOfUse + capitalWork + investmentProperty + goodwill + otherIntangible + intangibleUnderDev + investmentSubsidiary + otherFinancialAssetsNonCurrent + incomeTaxAssets + deferredTaxAssets + otherNonCurrentAssets
    const totalCurrentAssets = inventory + tradeReceivables + cashEquivalents + loansCurrent + otherFinancialAssetsCurrent + otherCurrentAssets
    const totalAssets = totalNonCurrentAssets + totalCurrentAssets

    const totalEquity = equityShareCapital + otherEquity

    const totalNonCurrentLiabilities = leaseLiabilitiesNonCurrent + otherFinancialLiabilitiesNonCurrent + provisionsNonCurrent + otherNonCurrentLiabilities
    const totalCurrentLiabilities = borrowingsCurrent + leaseLiabilitiesCurrent + duesMicro + duesOther + otherFinancialLiabilitiesCurrent + otherCurrentLiabilities + provisionsCurrent + currentTaxLiabilities
    const totalLiabilities = totalNonCurrentLiabilities + totalCurrentLiabilities
    const totalEquityAndLiabilities = totalEquity + totalLiabilities

    return {
      ppe: fmt(ppe),
      right_of_use_assets: fmt(rightOfUse),
      capital_work_in_progress: fmt(capitalWork),
      investment_property: fmt(investmentProperty),
      goodwill: fmt(goodwill),
      other_intangible_assets: fmt(otherIntangible),
      intangible_assets_under_development: fmt(intangibleUnderDev),
      investment_in_subsidiary: fmt(investmentSubsidiary),
      other_financial_assets_non_current: fmt(otherFinancialAssetsNonCurrent),
      income_tax_assets: fmt(incomeTaxAssets),
      deferred_tax_assets: fmt(deferredTaxAssets),
      other_noncurrent_assets: fmt(otherNonCurrentAssets),
      total_noncurrent_assets: fmt(totalNonCurrentAssets),
      inventory: fmt(inventory),
      trade_receivables: fmt(tradeReceivables),
      cash_equivalents: fmt(cashEquivalents),
      loans_current: fmt(loansCurrent),
      other_financial_assets_current: fmt(otherFinancialAssetsCurrent),
      other_current_assets: fmt(otherCurrentAssets),
      total_current_assets: fmt(totalCurrentAssets),
      total_assets: fmt(totalAssets),
      equity_share_capital: fmt(equityShareCapital),
      other_equity: fmt(otherEquity),
      total_equity: fmt(totalEquity),
      lease_liabilities_non_current: fmt(leaseLiabilitiesNonCurrent),
      other_financial_liabilities_non_current: fmt(otherFinancialLiabilitiesNonCurrent),
      provisions_non_current: fmt(provisionsNonCurrent),
      other_non_current_liabilities: fmt(otherNonCurrentLiabilities),
      total_non_current_liabilities: fmt(totalNonCurrentLiabilities),
      borrowings_current: fmt(borrowingsCurrent),
      lease_liabilities_current: fmt(leaseLiabilitiesCurrent),
      dues_micro_enterprises: fmt(duesMicro),
      dues_other_creditors: fmt(duesOther),
      other_financial_liabilities_current: fmt(otherFinancialLiabilitiesCurrent),
      other_current_liabilities: fmt(otherCurrentLiabilities),
      provisions_current: fmt(provisionsCurrent),
      current_tax_liabilities: fmt(currentTaxLiabilities),
      total_current_liabilities: fmt(totalCurrentLiabilities),
      total_liabilities: fmt(totalLiabilities),
      total_equity_and_liabilities: fmt(totalEquityAndLiabilities),
    }
  }

  return { curr: build(7), prev: build(8) }
}

// Table row definitions — order matches API keys
export const BS_ROWS = [
  // ── NON-CURRENT ASSETS ──────────────────────────────────
  { label: 'A ASSETS', noteNo: '', isHeader: true },
  { label: 'NON-CURRENT ASSETS', noteNo: '', isHeader: true },
  { label: 'Property, plant and equipment', noteNo: 4, prevKey: 'ppe', currKey: 'ppe' },
  { label: 'Right-of-use-assets', noteNo: 5, prevKey: 'right_of_use_assets', currKey: 'right_of_use_assets' },
  { label: 'Capital work-in-progress', noteNo: 6, prevKey: 'capital_work_in_progress', currKey: 'capital_work_in_progress' },
  { label: 'Investment property', noteNo: 7, prevKey: 'investment_property', currKey: 'investment_property' },
  { label: 'Goodwill', noteNo: 8, prevKey: 'goodwill', currKey: 'goodwill' },
  { label: 'Other intangible assets', noteNo: 9, prevKey: 'other_intangible_assets', currKey: 'other_intangible_assets' },
  { label: 'Intangible assets under development', noteNo: 10, prevKey: 'intangible_assets_under_development', currKey: 'intangible_assets_under_development' },
  { label: 'Investment in wholly owned subsidiary', noteNo: 11, prevKey: 'investment_in_subsidiary', currKey: 'investment_in_subsidiary' },
  { label: 'Financial assets', noteNo: '', isSubHeader: true },
  { label: 'Other financial assets', noteNo: 12, prevKey: 'other_financial_assets_non_current', currKey: 'other_financial_assets_non_current' },
  { label: 'Income tax assets (net)', noteNo: 13, prevKey: 'income_tax_assets', currKey: 'income_tax_assets' },
  { label: 'Deferred tax assets (net)', noteNo: 32, prevKey: 'deferred_tax_assets', currKey: 'deferred_tax_assets' },
  { label: 'Other non-current assets', noteNo: 14, prevKey: 'other_noncurrent_assets', currKey: 'other_noncurrent_assets' },
  { label: 'TOTAL NON-CURRENT ASSETS', noteNo: '', isBold: true, prevKey: 'total_noncurrent_assets', currKey: 'total_noncurrent_assets' },

  // ── CURRENT ASSETS ───────────────────────────────────────
  { label: 'CURRENT ASSETS', noteNo: '', isHeader: true },
  { label: 'Inventories', noteNo: 15, prevKey: 'inventory', currKey: 'inventory' },
  { label: 'Financial assets', noteNo: '', isSubHeader: true },
  { label: 'Trade receivables', noteNo: 16, prevKey: 'trade_receivables', currKey: 'trade_receivables' },
  { label: 'Cash and cash equivalents', noteNo: 17, prevKey: 'cash_equivalents', currKey: 'cash_equivalents' },
  { label: 'Loans', noteNo: 18, prevKey: 'loans_current', currKey: 'loans_current' },
  { label: 'Other financial assets', noteNo: 19, prevKey: 'other_financial_assets_current', currKey: 'other_financial_assets_current' },
  { label: 'Other current assets', noteNo: 20, prevKey: 'other_current_assets', currKey: 'other_current_assets' },
  { label: 'TOTAL CURRENT ASSETS', noteNo: '', isBold: true, prevKey: 'total_current_assets', currKey: 'total_current_assets' },
  { label: 'TOTAL ASSETS', noteNo: '', isBold: true, prevKey: 'total_assets', currKey: 'total_assets' },

  // ── EQUITY ───────────────────────────────────────────────
  { label: 'B EQUITY AND LIABILITIES', noteNo: '', isHeader: true },
  { label: 'EQUITY', noteNo: '', isHeader: true },
  { label: 'Equity share capital', noteNo: 21, prevKey: 'equity_share_capital', currKey: 'equity_share_capital' },
  { label: 'Other equity', noteNo: 22, prevKey: 'other_equity', currKey: 'other_equity' },
  { label: 'TOTAL EQUITY', noteNo: '', isBold: true, prevKey: 'total_equity', currKey: 'total_equity' },

  // ── NON-CURRENT LIABILITIES ──────────────────────────────
  { label: 'LIABILITIES', noteNo: '', isHeader: true },
  { label: 'NON-CURRENT LIABILITIES', noteNo: '', isHeader: true },
  { label: 'Financial liabilities', noteNo: '', isSubHeader: true },
  { label: 'Lease Liabilities', noteNo: 23, prevKey: 'lease_liabilities_non_current', currKey: 'lease_liabilities_non_current' },
  { label: 'Other financial liabilities', noteNo: 24, prevKey: 'other_financial_liabilities_non_current', currKey: 'other_financial_liabilities_non_current' },
  { label: 'Provisions', noteNo: 25, prevKey: 'provisions_non_current', currKey: 'provisions_non_current' },
  { label: 'Other non-current liabilities', noteNo: 26, prevKey: 'other_non_current_liabilities', currKey: 'other_non_current_liabilities' },
  { label: 'TOTAL NON-CURRENT LIABILITIES', noteNo: '', isBold: true, prevKey: 'total_non_current_liabilities', currKey: 'total_non_current_liabilities' },

  // ── CURRENT LIABILITIES ──────────────────────────────────
  { label: 'CURRENT LIABILITIES', noteNo: '', isHeader: true },
  { label: 'Financial liabilities', noteNo: '', isSubHeader: true },
  { label: 'Borrowings', noteNo: 27, prevKey: 'borrowings_current', currKey: 'borrowings_current' },
  { label: 'Lease Liabilities', noteNo: 23, prevKey: 'lease_liabilities_current', currKey: 'lease_liabilities_current' },
  { label: 'Trade payables', noteNo: '', isSubHeader: true },
  { label: 'Total outstanding dues of micro enterprises and small enterprises; and', noteNo: 28, prevKey: 'dues_micro_enterprises', currKey: 'dues_micro_enterprises' },
  { label: 'Total outstanding dues of creditors other than micro enterprises and small enterprises', noteNo: 28, prevKey: 'dues_other_creditors', currKey: 'dues_other_creditors' },
  { label: 'Other financial liabilities', noteNo: 29, prevKey: 'other_financial_liabilities_current', currKey: 'other_financial_liabilities_current' },
  { label: 'Other current liabilities', noteNo: 30, prevKey: 'other_current_liabilities', currKey: 'other_current_liabilities' },
  { label: 'Provisions', noteNo: 31, prevKey: 'provisions_current', currKey: 'provisions_current' },
  { label: 'Current tax Liabilities (Net)', noteNo: 33, prevKey: 'current_tax_liabilities', currKey: 'current_tax_liabilities' },
  { label: 'TOTAL CURRENT LIABILITIES', noteNo: '', isBold: true, prevKey: 'total_current_liabilities', currKey: 'total_current_liabilities' },
  { label: 'TOTAL LIABILITIES', noteNo: '', isBold: true, prevKey: 'total_liabilities', currKey: 'total_liabilities' },
  { label: 'TOTAL EQUITY AND LIABILITIES', noteNo: '', isBold: true, prevKey: 'total_equity_and_liabilities', currKey: 'total_equity_and_liabilities' },
]