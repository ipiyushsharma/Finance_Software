// Path: src/pages/Utility/sections/UtilityTable.tsx
// ============================================================

import React from 'react'
import type { UtilityRow } from '../../../types/utility'

interface Props {
  rows:          UtilityRow[]
  row10:         UtilityRow
  row9Value:     number
  row11Value:    number
  onUpdateRow:   (s_no: number, field: keyof UtilityRow, value: string) => void
  onUpdateRow10: (field: keyof UtilityRow, value: string) => void
}

const ColHeader = ({ label }: { label: string }) => (
  <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">{label}</th>
)

export const UtilityTable: React.FC<Props> = ({
  rows, row10, row9Value, row11Value, onUpdateRow, onUpdateRow10,
}) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <h2 className="text-blue-600 font-semibold text-lg border-b border-blue-600 pb-1 mb-4">
        Cost Details
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <ColHeader label="S.No." />
              <ColHeader label="Particulars" />
              <ColHeader label="Qty." />
              <ColHeader label="Per Unit" />
              <ColHeader label="Value" />
            </tr>
          </thead>
          <tbody>
            {/* Rows 1-8 — user input */}
            {rows.map(row => (
              <tr key={row.s_no} className="hover:bg-gray-50">
                <td className="px-4 py-2 border border-gray-200 text-gray-500">{row.s_no}</td>
                <td className="px-4 py-2 border border-gray-200">{row.particular}</td>
                {(['qty', 'per_unit', 'value'] as const).map(field => (
                  <td key={field} className="px-4 py-2 border border-gray-200">
                    <input
                      type="text"
                      value={row[field]}
                      onChange={e => onUpdateRow(row.s_no, field, e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                      placeholder="-"
                    />
                  </td>
                ))}
              </tr>
            ))}

            {/* Row 9 — auto calculated */}
            <tr className="bg-blue-50 font-semibold">
              <td className="px-4 py-2 border border-gray-200">9</td>
              <td className="px-4 py-2 border border-gray-200">Cost of Power Generation (1 to 7)</td>
              <td className="px-4 py-2 border border-gray-200 text-center">-</td>
              <td className="px-4 py-2 border border-gray-200 text-center">-</td>
              <td className="px-4 py-2 border border-gray-200 text-right">
                {row9Value.toFixed(2)}
              </td>
            </tr>

            {/* Row 10 — user input */}
            <tr className="hover:bg-gray-50">
              <td className="px-4 py-2 border border-gray-200 text-gray-500">10</td>
              <td className="px-4 py-2 border border-gray-200">{row10.particular}</td>
              {(['qty', 'per_unit', 'value'] as const).map(field => (
                <td key={field} className="px-4 py-2 border border-gray-200">
                  <input
                    type="text"
                    value={row10[field]}
                    onChange={e => onUpdateRow10(field, e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                    placeholder="-"
                  />
                </td>
              ))}
            </tr>

            {/* Row 11 — auto calculated */}
            <tr className="bg-blue-50 font-semibold">
              <td className="px-4 py-2 border border-gray-200">11</td>
              <td className="px-4 py-2 border border-gray-200">Total cost of power consumed (9 + 10)</td>
              <td className="px-4 py-2 border border-gray-200 text-center">-</td>
              <td className="px-4 py-2 border border-gray-200 text-center">-</td>
              <td className="px-4 py-2 border border-gray-200 text-right">
                {row11Value.toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}