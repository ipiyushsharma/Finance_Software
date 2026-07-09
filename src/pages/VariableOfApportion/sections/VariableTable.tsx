// Path: src/pages/VariableOfApportion/sections/VariableTable.tsx

import React from 'react'
import type { VariableRow } from '../../../types/allocation'

interface Props {
  rows: VariableRow[]
  selectedCode: string | null
  onSelectRow: (code: string) => void
  onUpdateVariable: (code: string, value: string) => void
  onDelete: () => void
  onSave: () => void
}

export const VariableTable: React.FC<Props> = ({
  rows, selectedCode, onSelectRow, onUpdateVariable, onDelete, onSave,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Variable of Apportionment
    </h2>

    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            {['Head', 'Code', 'Name', 'Department', 'Variable of Bases', '% Variable', 'Flag'].map(h => (
              <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold text-xs">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}
              onClick={() => !row.isParent && onSelectRow(row.code)}
              className={`transition-colors
                ${row.isParent ? 'bg-blue-50 font-medium' : 'cursor-pointer hover:bg-gray-50'}
                ${selectedCode === row.code ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}
              `}
            >
              <td className="border border-gray-200 px-3 py-2">{row.head}</td>
              <td className="border border-gray-200 px-3 py-2">{row.code}</td>
              <td className="border border-gray-200 px-3 py-2">{row.name}</td>
              <td className="border border-gray-200 px-3 py-2">{row.additional_info}</td>

              {/* Variable input */}
              <td className="border border-gray-200 px-2 py-1"
                onClick={e => e.stopPropagation()}>
                {row.isParent
                  ? <span className="text-gray-400 text-center block">—</span>
                  : <input type="text" value={row.variable_of_bases}
                      onChange={e => onUpdateVariable(row.code, e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-sm
                        focus:ring-2 focus:ring-blue-400 outline-none focus:bg-blue-50"
                    />
                }
              </td>

              {/* % input (readonly) */}
              <td className="border border-gray-200 px-2 py-1">
                {row.isParent
                  ? <span className="text-gray-400 text-center block">—</span>
                  : <input type="text" value={row.percent_variable_of_bases} readOnly
                      className="w-full px-2 py-1 border border-gray-100 rounded text-sm bg-gray-50 text-center"
                    />
                }
              </td>

              {/* Flag */}
              <td className="border border-gray-200 px-3 py-2 text-center">
                <span className={`inline-block w-8 h-5 rounded
                  ${row.isParent ? 'bg-red-400' : row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-400'}`}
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