// Path: src/pages/PrimaryAllocation/sections/GLCostingTable.tsx
// ============================================================

import React, { useRef } from 'react'
import type { GLCostingRow } from '../../../types/primaryAllocation'
import { Pagination } from '../../../components/ui/Pagination'

interface Props {
  // All data
  allRows: GLCostingRow[]
  // Current page data
  pageData: GLCostingRow[]
  currentPage: number
  totalPages: number
  rowsPerPage: number
  onPageChange: (page: number) => void

  selectedId: string | null
  showImport: boolean
  loading: boolean
  error: string
  successMsg: string
  onSelectRow: (id: string) => void
  onUpdateRow: (id: string, field: keyof GLCostingRow, value: string) => void
  onAddRow: () => void
  onDelete: () => void
  onClearAll: () => void
  onSave: () => void
  onImport: (file: File) => void
  onExport: () => void
}

const FIELDS: { key: keyof GLCostingRow; label: string; placeholder: string; width: string }[] = [
  { key: 'gl_code',     label: 'GL Code',        placeholder: 'GL Code',    width: 'w-24' },
  { key: 'gl_desc',     label: 'GL Description', placeholder: 'GL Desc',    width: 'w-40' },
  { key: 'cost_centre', label: 'Cost Centre',    placeholder: 'CC Code',    width: 'w-24' },
  { key: 'name',        label: 'CC Name',        placeholder: 'CC Name',    width: 'w-32' },
  { key: 'amount',      label: 'Amount',         placeholder: 'Amount',     width: 'w-24' },
  { key: 'head',        label: 'Head',           placeholder: 'Head',       width: 'w-28' },
  { key: 'dept',        label: 'Dept',           placeholder: 'Dept',       width: 'w-24' },
]

export const GLCostingTable: React.FC<Props> = ({
  allRows, pageData, currentPage, totalPages, rowsPerPage, onPageChange,
  selectedId, showImport, loading, error, successMsg,
  onSelectRow, onUpdateRow, onAddRow, onDelete, onClearAll,
  onSave, onImport, onExport,
}) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const greenCount = allRows.filter(r => r.flag === 'Green Flag').length

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4 inline-block">
            GL Entries
          </h2>
          <span className="ml-3 text-xs text-gray-500">
            Total: <strong>{allRows.length}</strong> |
            Complete: <strong className="text-green-600">{greenCount}</strong> |
            Incomplete: <strong className="text-red-500">{allRows.length - greenCount}</strong>
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {showImport ? (
            <>
              <input ref={fileRef} type="file" accept=".csv" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) onImport(f); if (fileRef.current) fileRef.current.value = '' }} />
              <button onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600">
                📁 Upload CSV
              </button>
              <button onClick={onExport}
                className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
                ⬇ Export CSV
              </button>
            </>
          ) : (
            <button onClick={onAddRow}
              className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600">
              ➕ Add Row
            </button>
          )}
          <button onClick={onClearAll}
            className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
            🗑 Clear All
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMsg && <div className="mb-3 px-3 py-2 bg-green-100 text-green-700 rounded text-sm">{successMsg}</div>}
      {error && <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50 sticky top-0">
              {FIELDS.map(f => (
                <th key={f.key} className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold whitespace-nowrap">
                  {f.label}
                </th>
              ))}
              <th className="border border-gray-200 px-2 py-2 text-center text-blue-600 font-semibold w-12">
                Flag
              </th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={8} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                  No entries yet.
                </td>
              </tr>
            ) : pageData.map(row => (
              <tr key={row.id}
                onClick={() => onSelectRow(row.id)}
                className={`cursor-pointer transition-colors
                  ${selectedId === row.id
                    ? 'bg-blue-50 border-l-4 border-l-blue-500'
                    : row.flag === 'Green Flag' ? 'hover:bg-green-50' : 'hover:bg-red-50'
                  }`}
              >
                {FIELDS.map(f => (
                  <td key={f.key} className="border border-gray-200 px-1 py-1"
                    onClick={e => e.stopPropagation()}>
                    <input
                      type={f.key === 'amount' ? 'number' : 'text'}
                      value={row[f.key] as string}
                      onChange={e => onUpdateRow(row.id, f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={`${f.width} px-1.5 py-1 text-xs bg-transparent border-0
                        focus:outline-none focus:bg-blue-50 rounded`}
                    />
                  </td>
                ))}
                <td className="border border-gray-200 px-2 py-1 text-center">
                  <span className={`inline-block w-7 h-4 rounded
                    ${row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-400'}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalRows={allRows.length}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
      />

      {/* Actions */}
      <div className="flex justify-between items-center mt-4">
        <div className="flex gap-2">
          <button onClick={onDelete}
            className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600">
            Delete Selected
          </button>
        </div>
        <button onClick={onSave} disabled={loading}
          className="px-6 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 font-medium">
          {loading ? '⏳ Saving...' : '💾 Save to Database'}
        </button>
      </div>

    </div>
  )
}