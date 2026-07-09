// Path: src/pages/SecondaryCalculation/sections/SecondaryCalculationTable.tsx
// ============================================================

import React from 'react'
import { Pagination } from '../../../components/ui/Pagination'

interface SecondaryCalcRow {
  head: string
  code: string
  name: string
  dept: string
  variable_of_bases: string
  percent_variable_of_bases: string
  flag: 'Green Flag' | 'Red Flag'
}

interface SelectedParent {
  base: string
  code: string
  name: string
  head: string
  amount: number
}

interface SecondaryCalculationTableProps {
  parent: SelectedParent | null
  allRows: SecondaryCalcRow[]
  pageData: SecondaryCalcRow[]
  currentPage: number
  totalPages: number
  rowsPerPage: number
  selectedCode: string | null
  totalVariable: number
  totalPercent: number
  saving: boolean
  onPageChange: (page: number) => void
  onRowSelect: (code: string) => void
  onUpdateVariable: (code: string, value: string) => void
  onSave: () => void
  onExport: () => void
  onImport: (file: File) => void
  onDelete: () => void
}

export const SecondaryCalculationTable: React.FC<SecondaryCalculationTableProps> = ({
  parent,
  allRows,
  pageData,
  currentPage,
  totalPages,
  rowsPerPage,
  selectedCode,
  totalVariable,
  totalPercent,
  saving,
  onPageChange,
  onRowSelect,
  onUpdateVariable,
  onSave,
  onExport,
  onImport,
  onDelete,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onImport(file)
      e.target.value = ''
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4">
          Allocation Details
        </h2>
        <div className="flex gap-2">
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600">
            Import CSV
          </button>
          <button onClick={onExport}
            className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50">
              {['Head', 'Code', 'Name', 'Dept', 'Variable of Bases', '% Variable', 'Flag'].map(h => (
                <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold text-xs">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, i) => (
              <tr key={row.code} onClick={() => onRowSelect(row.code)}
                className={`cursor-pointer transition-colors
                  ${selectedCode === row.code ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}`}>
                <td className="border border-gray-200 px-3 py-2 text-xs">{row.head}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs font-mono">{row.code}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs">{row.name}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs text-gray-500">{row.dept}</td>

                <td className="border border-gray-200 px-1 py-1" onClick={e => e.stopPropagation()}>
                  <input type="text" value={row.variable_of_bases}
                    onChange={e => onUpdateVariable(row.code, e.target.value)}
                    placeholder="Enter value"
                    className="w-full px-2 py-1 border border-gray-200 rounded text-xs
                      focus:ring-2 focus:ring-blue-400 outline-none focus:bg-blue-50" />
                </td>

                <td className="border border-gray-200 px-1 py-1">
                  <input type="text" value={row.percent_variable_of_bases} readOnly
                    className="w-full px-2 py-1 border border-gray-100 rounded text-xs bg-gray-50 text-center"
                    placeholder="Auto-calculated" />
                </td>

                <td className="border border-gray-200 px-2 py-2 text-center">
                  <span className={`inline-block w-7 h-4 rounded
                    ${row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-400'}`} />
                </td>
              </tr>
            ))}

            <tr className="bg-gray-100 font-semibold border-t-2 border-blue-400">
              <td colSpan={4} className="border border-gray-200 px-3 py-2 text-xs text-blue-600">Total</td>
              <td className="border border-gray-200 px-3 py-2 text-xs text-center font-mono">
                {totalVariable.toFixed(2)}
              </td>
              <td className={`border border-gray-200 px-3 py-2 text-xs text-center font-bold
                ${Math.abs(totalPercent - 100) < 0.1 ? 'text-green-600' : 'text-red-600'}`}>
                {totalPercent.toFixed(2)}%
                {Math.abs(totalPercent - 100) >= 0.1 && (
                  <span className="ml-1 text-xs font-normal">(should be 100%)</span>
                )}
              </td>
              <td className="border border-gray-200 px-2 py-2" />
            </tr>
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalRows={allRows.length}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
      />

      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onDelete}
          disabled={!selectedCode}
          className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-40">
          Delete
        </button>
        <button onClick={onSave}
          disabled={saving}
          className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-60">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}