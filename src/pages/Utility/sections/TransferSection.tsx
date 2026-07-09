// Path: src/pages/Utility/sections/TransferSection.tsx
// ============================================================

import React from 'react'
import type { TransferSection as TSection, TransferRow } from '../../../types/utility'

interface Props {
  section:      TSection
  onAddRow:     (section_no: 12 | 13 | 14) => void
  onDeleteRow:  (section_no: 12 | 13 | 14, id: string) => void
  onUpdateRow:  (section_no: 12 | 13 | 14, id: string, field: keyof TransferRow, value: string) => void
}

export const TransferSection: React.FC<Props> = ({
  section, onAddRow, onDeleteRow, onUpdateRow,
}) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <div className="flex justify-between items-center border-b border-blue-600 pb-1 mb-4">
        <h2 className="text-blue-600 font-semibold text-lg">
          {section.section_no}. {section.title}
        </h2>
        <button
          onClick={() => onAddRow(section.section_no)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded"
        >
          + Add Row
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">Particulars</th>
              <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">Qty.</th>
              <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">Per Unit</th>
              <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">Value</th>
              <th className="px-4 py-2 border border-gray-200 text-blue-600 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {section.rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-gray-400 py-4">
                  No rows added yet. Click "+ Add Row" to add.
                </td>
              </tr>
            ) : (
              section.rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border border-gray-200">
                    <input
                      type="text"
                      value={row.label}
                      onChange={e => onUpdateRow(section.section_no, row.id, 'label', e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Enter particular"
                    />
                  </td>
                  {(['qty', 'per_unit', 'value'] as const).map(field => (
                    <td key={field} className="px-4 py-2 border border-gray-200">
                      <input
                        type="text"
                        value={row[field]}
                        onChange={e => onUpdateRow(section.section_no, row.id, field, e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                        placeholder="-"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-2 border border-gray-200">
                    <button
                      onClick={() => onDeleteRow(section.section_no, row.id)}
                      className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}