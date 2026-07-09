// Path: src/pages/BasisOfAllocation/sections/AllocationTable.tsx

import React from 'react'
import type { AllocationRow, AllocationBase } from '../../../types/allocation'

const BASE_OPTIONS: AllocationBase[] = [
  'Production Cost', 'Asset Value', 'Machine Hour',
  'Labour Hour', 'Connected Load', 'Area Occupied', 'Number of Manpower',
]

interface Props {
  rows: AllocationRow[]
  selectedId: number | null
  onSelectRow: (id: number) => void
  onBaseSelect: (id: number, base: AllocationBase) => void
  onEdit: (id: number) => void
  onDelete: () => void
  onSave: () => void
  error: string
  successMsg: string
}

export const AllocationTable: React.FC<Props> = ({
  rows, selectedId, onSelectRow, onBaseSelect, onEdit,
  onDelete, onSave, error, successMsg,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Basis of Allocation
    </h2>

    {successMsg && <div className="mb-3 px-3 py-2 bg-green-100 text-green-700 rounded text-sm">{successMsg}</div>}
    {error && <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            {['Code', 'Name', 'Head', 'Department', 'Select Base', 'Flag', 'Action'].map(h => (
              <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold text-xs">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={7} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
              No cost centers found.
            </td></tr>
          ) : rows.map(row => (
            <tr key={row.id}
              onClick={() => onSelectRow(row.id)}
              className={`cursor-pointer transition-colors ${selectedId === row.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}`}
            >
              <td className="border border-gray-200 px-3 py-2">{row.code}</td>
              <td className="border border-gray-200 px-3 py-2">{row.name}</td>
              <td className="border border-gray-200 px-3 py-2">{row.head}</td>
              <td className="border border-gray-200 px-3 py-2">{row.additional_info}</td>
              <td className="border border-gray-200 px-2 py-1" onClick={e => e.stopPropagation()}>
                <select
                  value={row.base}
                  onChange={e => onBaseSelect(row.id, e.target.value as AllocationBase)}
                  className="w-full p-2 border border-gray-200 rounded text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                >
                  <option value="">Select Base</option>
                  {BASE_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </td>
              <td className="border border-gray-200 px-3 py-2 text-center">
                <span className={`inline-block w-8 h-5 rounded ${row.base ? 'bg-green-500' : 'bg-red-200'}`} />
              </td>
              <td className="border border-gray-200 px-2 py-1 text-center" onClick={e => e.stopPropagation()}>
                <button
                  onClick={() => onEdit(row.id)}
                  disabled={!row.base}
                  className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600
                    disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Edit
                </button>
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