
/**
 * Calculates Financial Year labels based on a period.
 * Typically, in India, FY starts in April.
 * If period ends in April or later, the FY is Year - Year+1.
 * If period ends in March or earlier, the FY is Year-1 - Year.
 * 
 * @param periodFrom ISO date string (YYYY-MM-DD)
 * @param periodTo ISO date string (YYYY-MM-DD)
 * @returns { currentYear: string, previousYear: string }
 */
export function getFinancialYearLabels(periodFrom: string, periodTo: string) {
  if (!periodTo) return { currentYear: 'Current Year', previousYear: 'Previous Year' }
  
  const toDate = new Date(periodTo)
  const year = toDate.getFullYear()
  const month = toDate.getMonth() + 1 // 1-12
  
  let cyStart: number, cyEnd: number
  if (month >= 4) {
    // April to December: FY is current year to next year
    cyStart = year
    cyEnd = year + 1
  } else {
    // January to March: FY is previous year to current year
    cyStart = year - 1
    cyEnd = year
  }
  
  const cyLabel = `${cyStart}-${cyEnd.toString().slice(-2)}`
  const pyLabel = `${cyStart - 1}-${cyStart.toString().slice(-2)}`
  
  return { currentYear: cyLabel, previousYear: pyLabel }
}
