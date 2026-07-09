// Path: src/pages/Utility/sections/UtilityReportView.tsx
// ============================================================

import React from 'react'
import type { UtilityData } from '../../../types/utility'

interface CompanyInfo {
  name:           string
  address:        string
  cin:            string
  period_from:    string
  period_to:      string
  financial_year: string
}

interface Props {
  data:        UtilityData
  companyInfo: CompanyInfo
}

export const UtilityReportView: React.FC<Props> = ({ data, companyInfo }) => {

  // ── Calculations ───────────────────────────────────────────
  const row9Value = data.rows_data.rows
    .filter(r => r.s_no >= 1 && r.s_no <= 7)
    .reduce((sum, r) => sum + (parseFloat(r.value) || 0), 0)

  const row11Value = row9Value + (parseFloat(data.rows_data.row_10.value) || 0)

  const fmt = (val: string | number) => {
    const n = parseFloat(String(val))
    return isNaN(n) ? '-' : n.toLocaleString('en-IN', { minimumFractionDigits: 2 })
  }

  return (
    <div className="bg-white rounded-xl shadow p-6">

      {/* ── Company Header ─────────────────────────────────── */}
      <table className="w-full text-sm mb-2 border border-gray-300">
        <tbody>
          <tr>
            <td className="px-3 py-1 font-medium text-gray-600 w-40 border border-gray-300">CIN</td>
            <td className="px-3 py-1 border border-gray-300">{companyInfo.cin}</td>
          </tr>
          <tr>
            <td className="px-3 py-1 font-medium text-gray-600 border border-gray-300">Company Name</td>
            <td className="px-3 py-1 border border-gray-300">{companyInfo.name}</td>
          </tr>
          <tr>
            <td className="px-3 py-1 font-medium text-gray-600 border border-gray-300">Plant Address</td>
            <td className="px-3 py-1 border border-gray-300">{companyInfo.address}</td>
          </tr>
          <tr>
            <td className="px-3 py-1 font-medium text-gray-600 border border-gray-300">Financial Year</td>
            <td className="px-3 py-1 border border-gray-300">
              <span className="mr-8">From</span>
              {companyInfo.period_from}
              <span className="mx-8">End</span>
              {companyInfo.period_to}
            </td>
          </tr>
          <tr>
            <td className="px-3 py-1 font-medium text-gray-600 border border-gray-300">Period</td>
            <td className="px-3 py-1 border border-gray-300">
              <span className="mr-8">From</span>
              {companyInfo.period_from}
              <span className="mx-8">End</span>
              {companyInfo.period_to}
            </td>
          </tr>
        </tbody>
      </table>

      {/* ── Statement Title ────────────────────────────────── */}
      <div className="text-center font-semibold text-sm py-2 border border-gray-300 border-t-0 mb-0">
        Statement of Cost of {data.utility_type}
      </div>

      {/* ── Top Info Table ─────────────────────────────────── */}
      <table className="w-full text-sm border border-gray-300 border-t-0 mb-0">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-3 py-2 border border-gray-300 text-left font-medium">Particulars</th>
            <th className="px-3 py-2 border border-gray-300 text-left font-medium w-40">Unit of Measurement</th>
            <th className="px-3 py-2 border border-gray-300 text-left font-medium w-32">Qty.</th>
          </tr>
        </thead>
        <tbody>
          {data.top_info.map((row, i) => (
            <tr key={i}>
              <td className="px-3 py-1 border border-gray-300">{row.label}</td>
              <td className="px-3 py-1 border border-gray-300 text-gray-500">{row.unit}</td>
              <td className="px-3 py-1 border border-gray-300">{row.value || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ── Cost Details Table ─────────────────────────────── */}
      <table className="w-full text-sm border border-gray-300 border-t-0">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-3 py-2 border border-gray-300 text-left font-medium w-16">S.No.</th>
            <th className="px-3 py-2 border border-gray-300 text-left font-medium">Particulars</th>
            <th className="px-3 py-2 border border-gray-300 text-right font-medium w-28">Qty.</th>
            <th className="px-3 py-2 border border-gray-300 text-right font-medium w-28">Per Unit</th>
            <th className="px-3 py-2 border border-gray-300 text-right font-medium w-28">Value</th>
          </tr>
        </thead>
        <tbody>

          {/* Rows 1-8 */}
          {data.rows_data.rows.map(row => (
            <tr key={row.s_no}>
              <td className="px-3 py-1 border border-gray-300 text-gray-500">{row.s_no}</td>
              <td className="px-3 py-1 border border-gray-300">{row.particular}</td>
              <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.qty)}</td>
              <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.per_unit)}</td>
              <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.value)}</td>
            </tr>
          ))}

          {/* Row 9 — auto calc */}
          <tr className="bg-gray-50 font-semibold">
            <td className="px-3 py-1 border border-gray-300">9</td>
            <td className="px-3 py-1 border border-gray-300">Cost of Power Generation (1 to 7)</td>
            <td className="px-3 py-1 border border-gray-300 text-right">-</td>
            <td className="px-3 py-1 border border-gray-300 text-right">-</td>
            <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row9Value)}</td>
          </tr>

          {/* Row 10 */}
          <tr>
            <td className="px-3 py-1 border border-gray-300 text-gray-500">10</td>
            <td className="px-3 py-1 border border-gray-300">{data.rows_data.row_10.particular}</td>
            <td className="px-3 py-1 border border-gray-300 text-right">{fmt(data.rows_data.row_10.qty)}</td>
            <td className="px-3 py-1 border border-gray-300 text-right">{fmt(data.rows_data.row_10.per_unit)}</td>
            <td className="px-3 py-1 border border-gray-300 text-right">{fmt(data.rows_data.row_10.value)}</td>
          </tr>

          {/* Row 11 — auto calc */}
          <tr className="bg-gray-50 font-semibold">
            <td className="px-3 py-1 border border-gray-300">11</td>
            <td className="px-3 py-1 border border-gray-300">Total cost of power consumed (9 + 10)</td>
            <td className="px-3 py-1 border border-gray-300 text-right">-</td>
            <td className="px-3 py-1 border border-gray-300 text-right">-</td>
            <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row11Value)}</td>
          </tr>

          {/* Transfer Sections 12, 13, 14 */}
          {data.transfers.map(section => (
            <React.Fragment key={section.section_no}>

              {/* Section header row */}
              <tr className="bg-gray-200 font-semibold">
                <td className="px-3 py-1 border border-gray-300">{section.section_no}</td>
                <td className="px-3 py-1 border border-gray-300" colSpan={3}>{section.title}</td>
                <td className="px-3 py-1 border border-gray-300 text-right">
                  {fmt(
                    section.rows.reduce((sum, r) => sum + (parseFloat(r.value) || 0), 0)
                  )}
                </td>
              </tr>

              {/* Section rows */}
              {section.rows.map((row, i) => (
                <tr key={row.id}>
                  <td className="px-3 py-1 border border-gray-300 text-gray-400 pl-8">
                    {String.fromCharCode(97 + i)})
                  </td>
                  <td className="px-3 py-1 border border-gray-300 pl-8">{row.label}</td>
                  <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.qty)}</td>
                  <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.per_unit)}</td>
                  <td className="px-3 py-1 border border-gray-300 text-right">{fmt(row.value)}</td>
                </tr>
              ))}

            </React.Fragment>
          ))}

        </tbody>
      </table>
    </div>
  )
}