export function getFinancialYearLabels(_periodFrom: string, periodTo: string) {
  if (!periodTo) return { currentYear: '', previousYear: '' }
  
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
