// Path: src/pages/BasisOfApportionment/sections/ApportionmentTable.tsx

import React from 'react'
import type { BasisAllocationRecord } from '../../../types/allocation'

interface ApportionRow extends BasisAllocationRecord {
  variable_of_bases: string
  percent_variable_of_bases: string
}

interface Props {
  rows: ApportionRow[]
  selectedId: number | null
  onSelectRow: (id: number) => void
  onUpdateVariable: (id: number, value: string) => void
  onDelete: () => void
  onSave: () => void
  error: string
  successMsg: string
}

export const ApportionmentTable: React.FC<Props> = ({
  rows, selectedId, onSelectRow, onUpdateVariable,
  onDelete, onSave, error, successMsg,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Basis of Apportionment
    </h2>

    {successMsg && <div className="mb-3 px-3 py-2 bg-green-100 text-green-700 rounded text-sm">{successMsg}</div>}
    {error && <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            {['Base Code', 'Base Name', 'CC Code', 'CC Name', 'Head', 'Department', 'Variable', '% Variable', 'Flag'].map(h => (
              <th key={h} className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold text-xs">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={9} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
              No data found. Please save Basis of Allocation first.
            </td></tr>
          ) : rows.map(row => (
            <tr key={row.id}
              onClick={() => onSelectRow(row.id)}
              className={`cursor-pointer transition-colors
                ${selectedId === row.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}`}
            >
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.base_code}</td>
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.base}</td>
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.code}</td>
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.name}</td>
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.head}</td>
              <td className="border border-gray-200 px-2 py-2 text-xs">{row.additional_info}</td>

              {/* Variable input */}
              <td className="border border-gray-200 px-1 py-1" onClick={e => e.stopPropagation()}>
                <input type="text" value={row.variable_of_bases}
                  onChange={e => onUpdateVariable(row.id, e.target.value)}
                  className="w-full px-2 py-1 border border-gray-200 rounded text-xs
                    focus:ring-2 focus:ring-blue-400 outline-none focus:bg-blue-50"
                />
              </td>

              {/* % readonly */}
              <td className="border border-gray-200 px-1 py-1">
                <input type="text" value={row.percent_variable_of_bases} readOnly
                  className="w-full px-2 py-1 border border-gray-100 rounded text-xs bg-gray-50 text-center"
                />
              </td>

              {/* Flag */}
              <td className="border border-gray-200 px-2 py-2 text-center">
                <span className={`inline-block w-7 h-4 rounded
                  ${row.variable_of_bases && row.percent_variable_of_bases ? 'bg-green-500' : 'bg-red-400'}`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="flex justify-end gap-2 mt-4">
      <button onClick={onDelete}
        className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600">
        Delete
      </button>
      <button onClick={onSave}
        className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600">
        Save
      </button>
    </div>
  </div>
)