// Path: src/pages/Utility/sections/TopInfoSection.tsx
// ============================================================

import React from 'react'
import type { TopInfoRow } from '../../../types/utility'

interface Props {
  utilityType: string
  topInfo:     TopInfoRow[]
  onUpdate:    (index: number, value: string) => void
}

export const TopInfoSection: React.FC<Props> = ({ utilityType, topInfo, onUpdate }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <h2 className="text-blue-600 font-semibold text-lg border-b border-blue-600 pb-1 mb-4">
        Statement of Cost of {utilityType}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left px-4 py-2 border border-gray-200">Particulars</th>
              <th className="text-left px-4 py-2 border border-gray-200">Unit of Measurement</th>
              <th className="text-left px-4 py-2 border border-gray-200">Qty.</th>
            </tr>
          </thead>
          <tbody>
            {topInfo.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-4 py-2 border border-gray-200">{row.label}</td>
                <td className="px-4 py-2 border border-gray-200 text-gray-500">{row.unit}</td>
                <td className="px-4 py-2 border border-gray-200">
                  <input
                    type="text"
                    value={row.value}
                    onChange={e => onUpdate(index, e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                    placeholder="Enter value"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}