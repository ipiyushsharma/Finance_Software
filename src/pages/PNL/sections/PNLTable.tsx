// Path: src/pages/PNL/sections/PNLTable.tsx
// ============================================================

import React from 'react'
import { PNL_ROWS } from '../../../utils/pnlHelpers'
import type { PNLValues } from '../../../types/pnl'

interface Props {
  currValues: PNLValues
  prevValues: PNLValues
  onUpdateCurr: (key: string, value: string) => void
  onUpdatePrev: (key: string, value: string) => void
  periodTo: string // (ab optional ho gaya, use nahi ho raha)
}

// Helper to get financial year from period date
const getFinancialYear = (periodTo: string): { current: string; previous: string } => {
  if (!periodTo) {
    const today = new Date()
    const year = today.getFullYear()
    return {
      current: `${year}-${String(year + 1).slice(-2)}`,
      previous: `${year - 1}-${String(year).slice(-2)}`
    }
  }
  const date = new Date(periodTo)
  const year = date.getFullYear()
  // Financial year in India is April to March
  // If period ends in March, the FY is (year-1)-(year)
  // If period ends after March, the FY is (year)-(year+1)
  const month = date.getMonth() + 1
  let fyStart: number, fyEnd: number
  
  if (month <= 3) {
    // Period ends in Jan/Feb/Mar - this is end of FY (year-1)-(year)
    fyStart = year - 1
    fyEnd = year
  } else {
    // Period ends after March - this is within FY year-(year+1)
    fyStart = year
    fyEnd = year + 1
  }
  
  return {
    current: `${fyStart}-${String(fyEnd).slice(-2)}`,
    previous: `${fyStart - 1}-${String(fyEnd - 1).slice(-2)}`
  }
}

// Values are already in Lakhs from pnlHelpers
const getValueUnit = (_currValues: PNLValues, _prevValues: PNLValues): { divisor: number; label: string } => {
  return { divisor: 1, label: 'INR' }
}

// Format value with unit
const formatValue = (value: number, divisor: number): string => {
  return (value / divisor).toFixed(2)
}

// Simple label function with dynamic unit
const getYearLabel = (offset: number, periodTo: string, unitLabel: string): string => {
  const fy = getFinancialYear(periodTo)
  const unitText = unitLabel ? `(Rs. in ${unitLabel})` : ''
  if (offset === 0) {
    return `${fy.current}\n${unitText}`
  } else if (offset === -1) {
    return `${fy.previous}\n${unitText}`
  }
  return `\n${unitText}`
}

export const PNLTable: React.FC<Props> = ({
  currValues,
  prevValues,
  periodTo,
}) => {

  // Get dynamic unit based on values
  const { divisor, label: unitLabel } = getValueUnit(currValues, prevValues)
  const currLabel = getYearLabel(0, periodTo, unitLabel)
  const prevLabel = getYearLabel(-1, periodTo, unitLabel)

  return (
    <div className="overflow-x-auto mt-4">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold w-16">
              Note No.
            </th>
            <th className="border border-gray-300 px-3 py-3 text-left text-blue-600 font-semibold">
              Particulars
            </th>
            <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold whitespace-pre-line">
              {currLabel}
            </th>
            <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold whitespace-pre-line">
              {prevLabel}
            </th>
          </tr>
        </thead>

        <tbody>
          {PNL_ROWS.map((row, i) => {
            // ── Header row ──────────────────────
            if (row.isHeader) {
              return (
                <tr key={i} className="bg-gray-100">
                  <td colSpan={4} className="border border-gray-300 px-3 py-2 font-bold text-gray-800">
                    {row.label}
                  </td>
                </tr>
              )
            }

            // ── Data row ─────────────────────
            const rawCurr = row.rowKey ? (currValues[row.rowKey] ?? '') : ''
            const rawPrev = row.rowKey ? (prevValues[row.rowKey] ?? '') : ''

            // Parse actual values (keep sign for profit/loss color coding)
            const numCurr = rawCurr ? parseFloat(rawCurr) : 0
            const numPrev = rawPrev ? parseFloat(rawPrev) : 0

            // Check if this is a profit row that should show sign-based color
            const isProfitRow = row.rowKey && ['profit_before_tax', 'profit_for_year', 'total_comprehensive', 'loss_before_prior'].includes(row.rowKey)

            // Format values with dynamic unit
            const currVal = rawCurr ? formatValue(Math.abs(numCurr), divisor) : ''
            const prevVal = rawPrev ? formatValue(Math.abs(numPrev), divisor) : ''

            // Determine color based on profit/loss
            const getValueColor = (value: number, isProfit: boolean) => {
              if (!isProfit) return ''
              if (value > 0) return 'text-green-700 font-semibold'
              if (value < 0) return 'text-red-700 font-semibold'
              return ''
            }

            const currColorClass = getValueColor(numCurr, isProfitRow)
            const prevColorClass = getValueColor(numPrev, isProfitRow)

            return (
              <tr key={i} className={`hover:bg-gray-50 transition-colors ${isProfitRow ? 'bg-blue-50' : ''}`}>
                <td className="border border-gray-300 px-3 py-2 text-center text-gray-500 text-xs">
                  {row.noteNo}
                </td>

                <td className={`border border-gray-300 px-3 py-2 ${row.isBold ? 'font-bold' : ''} ${isProfitRow ? 'text-blue-800' : ''}`}>
                  {row.label}
                </td>

                {/* Current Year - READ ONLY */}
                <td className={`border border-gray-300 px-1 py-1 text-right font-mono text-sm bg-gray-50 py-2 ${currColorClass}`}>
                  {currVal || '0.00'}
                </td>

                {/* Previous Year - READ ONLY */}
                <td className={`border border-gray-300 px-1 py-1 text-right font-mono text-sm bg-gray-50 py-2 ${prevColorClass}`}>
                  {prevVal || '0.00'}
                </td>

              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}