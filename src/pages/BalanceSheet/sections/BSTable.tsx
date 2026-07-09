// Path: src/pages/BalanceSheet/sections/BSTable.tsx
// ============================================================

import React from 'react'
import { BS_ROWS } from '../../../utils/balanceSheetHelpers'
import type { BSData } from '../../../types/balanceSheet'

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

interface Props {
  currentBS: BSData
  previousBS: BSData
  prevDate: string
  currDate: string
  periodTo: string
}

export const BSTable: React.FC<Props> = ({
  currentBS, previousBS, prevDate, currDate, periodTo,
}) => (
  <div className="overflow-x-auto mt-4">
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="bg-gray-50">
          <th className="border border-gray-300 px-3 py-3 text-left text-blue-600 font-semibold w-1/2">
            Particulars
          </th>
          <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold w-16">
            Note No.
          </th>
          <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold"
            dangerouslySetInnerHTML={{ __html: `${getFinancialYear(periodTo).previous}<br/><span class="text-xs font-normal">(Rs. in lakhs)</span>` }}
          />
          <th className="border border-gray-300 px-3 py-3 text-center text-blue-600 font-semibold"
            dangerouslySetInnerHTML={{ __html: `${getFinancialYear(periodTo).current}<br/><span class="text-xs font-normal">(Rs. in lakhs)</span>` }}
          />
        </tr>
      </thead>

      <tbody>
        {BS_ROWS.map((row, i) => {
          // ── Header row (colspan 4) ──────────────────────
          if (row.isHeader) {
            return (
              <tr key={i} className="bg-gray-100">
                <td colSpan={4} className="border border-gray-300 px-3 py-2 font-bold text-gray-800">
                  {row.label}
                </td>
              </tr>
            )
          }

          // ── Sub-header row (colspan 4, italic) ──────────
          if (row.isSubHeader) {
            return (
              <tr key={i}>
                <td colSpan={4} className="border border-gray-300 px-3 py-2 text-gray-600 italic">
                  {row.label}
                </td>
              </tr>
            )
          }

          // ── Data row ─────────────────────────────────────
          const prevVal = row.prevKey ? String(previousBS[row.prevKey] ?? '') : ''
          const currVal = row.currKey ? String(currentBS[row.currKey] ?? '') : ''

          return (
            <tr key={i} className="hover:bg-gray-50 transition-colors">
              <td className={`border border-gray-300 px-3 py-2 ${row.isBold ? 'font-bold' : ''}`}>
                {row.label}
              </td>
              <td className="border border-gray-300 px-3 py-2 text-center text-gray-500 text-xs">
                {row.noteNo}
              </td>

              {/* Previous Year - Read-only */}
              <td className="border border-gray-300 px-3 py-2 text-right font-mono text-sm bg-gray-50">
                {prevVal}
              </td>

              {/* Current Year - Read-only */}
              <td className="border border-gray-300 px-3 py-2 text-right font-mono text-sm bg-gray-50">
                {currVal}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
)