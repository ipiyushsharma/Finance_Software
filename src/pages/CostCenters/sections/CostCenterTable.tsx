// Path: src/pages/CostCenters/sections/CostCenterTable.tsx
// ============================================================

import React, { useRef } from 'react'
import type { CostCenter } from '../../../types/costCenter'
import { SelectInput } from '../../../components/ui/SelectInput'
import { TextInput } from '../../../components/ui/TextInput'

const HEAD_OPTIONS = [
  { label: 'Select Head', value: '' },
  { label: 'Production', value: 'Production' },
  { label: 'Utility', value: 'Utility' },
  { label: 'Support Center', value: 'Support Center' },
  { label: 'Cost Pool', value: 'Cost Pool' },
]

interface Props {
  pageData: CostCenter[]
  selectedId: string | null
  showImport: boolean
  loading: boolean
  successMsg: string
  error: string
  currentPage: number
  totalPages: number
  totalCount: number
  rowsPerPage: number
  onSelectRow: (id: string) => void
  onUpdateCell: (id: string, field: keyof CostCenter, value: string) => void
  onSaveRow: (id: string) => void
  onEdit: () => void
  onDelete: () => void
  onSaveAll: () => void
  onClearAll: () => void
  onImport: (file: File) => void
  onExport: () => void
  onPageChange: (page: number) => void
}

export const CostCenterTable: React.FC<Props> = ({
  pageData, selectedId, showImport, loading, successMsg, error,
  currentPage, totalPages, totalCount, rowsPerPage,
  onSelectRow, onUpdateCell, onSaveRow,
  onEdit, onDelete, onSaveAll, onClearAll,
  onImport, onExport, onPageChange,
}) => {
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4">
          Cost Centers
        </h2>
        <div className="flex gap-2">
          {showImport && (
            <>
              <input ref={fileRef} type="file" accept=".csv" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) onImport(f); if (fileRef.current) fileRef.current.value = '' }}
              />
              <button onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
                Upload CSV
              </button>
              <button onClick={onExport}
                className="px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600">
                Export CSV
              </button>
            </>
          )}
          <button onClick={onClearAll}
            className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
            Clear All
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMsg && <div className="mb-3 px-4 py-2 bg-green-100 text-green-800 rounded text-sm">{successMsg}</div>}
      {error && <div className="mb-3 px-4 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm" id="costTable">
          <thead>
            <tr className="bg-gray-50">
              {['Cost Center Code', 'Cost Center Name', 'Cost Center Head', 'Department', 'Flag'].map(h => (
                <th key={h} className="border border-gray-300 px-3 py-2 text-left text-blue-600 font-semibold text-xs">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 && (
              <tr>
                <td colSpan={5} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                  No cost centers added yet.
                </td>
              </tr>
            )}
            {pageData.map(cc => {
              const isSelected = cc.id === selectedId
              const isEditing = !!cc.isEditing

              return (
                <tr key={cc.id}
                  onClick={() => onSelectRow(cc.id)}
                  className={`cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}`}
                >
                  {/* Code */}
                  <td className="border border-gray-200 px-2 py-1.5">
                    {isEditing
                      ? <TextInput value={cc.code} onChange={e => onUpdateCell(cc.id, 'code', e.target.value)} className="text-xs" />
                      : cc.code}
                  </td>

                  {/* Name */}
                  <td className="border border-gray-200 px-2 py-1.5">
                    {isEditing
                      ? <TextInput value={cc.name} onChange={e => onUpdateCell(cc.id, 'name', e.target.value)} className="text-xs" />
                      : cc.name}
                  </td>

                  {/* Head */}
                  <td className="border border-gray-200 px-2 py-1.5">
                    {isEditing
                      ? <SelectInput options={HEAD_OPTIONS} value={cc.head}
                          onChange={e => onUpdateCell(cc.id, 'head', e.target.value)} className="text-xs" />
                      : cc.head}
                  </td>

                  {/* Additional Info */}
                  <td className="border border-gray-200 px-2 py-1.5">
                    <TextInput
                      value={cc.additionalInfo}
                      onChange={e => onUpdateCell(cc.id, 'additionalInfo', e.target.value)}
                      className="text-xs border-0 bg-transparent focus:bg-blue-50 p-1"
                    />
                  </td>

                  {/* Flag */}
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    <span className={`inline-block w-8 h-5 rounded ${cc.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-500'}`} />
                    {isEditing && (
                      <button onClick={e => { e.stopPropagation(); onSaveRow(cc.id) }}
                        className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded hover:bg-green-600">
                        ✓
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalCount > rowsPerPage && (
        <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
          <span className="text-xs text-gray-500">
            Showing {(currentPage - 1) * rowsPerPage + 1}–{Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
          </span>
          <div className="flex gap-1">
            {[
              { label: 'First', page: 1, disabled: currentPage === 1 },
              { label: 'Prev', page: currentPage - 1, disabled: currentPage === 1 },
              { label: 'Next', page: currentPage + 1, disabled: currentPage === totalPages },
              { label: 'Last', page: totalPages, disabled: currentPage === totalPages },
            ].map(btn => (
              <button key={btn.label} disabled={btn.disabled} onClick={() => onPageChange(btn.page)}
                className={`px-3 py-1 text-xs rounded border transition-colors
                  ${btn.disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Row Actions */}
      <div className="flex gap-2 mt-4 justify-end">
        <button onClick={onEdit}
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
          Edit
        </button>
        <button onClick={onDelete}
          className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600">
          Delete
        </button>
        <button onClick={onSaveAll} disabled={loading}
          className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  )
}