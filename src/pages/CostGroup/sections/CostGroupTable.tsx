// Path: src/pages/CostGroup/sections/CostGroupTable.tsx

import React, { useRef } from 'react'
import type { CostGroupRow } from '../../../types/costGroup'
import { DropdownHeader } from './DropdownHeader'
import { Pagination } from '../../../components/ui/Pagination'

interface Props {
  allRows: CostGroupRow[]
  pageData: CostGroupRow[]
  currentPage: number
  totalPages: number
  rowsPerPage: number
  onPageChange: (p: number) => void
  selectedId: string | null
  showImport: boolean
  loading: boolean
  error: string
  successMsg: string
  extraAmountCols: string[]
  onSelectRow: (id: string) => void
  onUpdateRow: (id: string, field: keyof CostGroupRow, value: string) => void
  onAddRow: () => void
  onAddAmountCol: () => void
  onDelete: () => void
  onClearAll: () => void
  onSave: () => void
  onImport: (file: File) => void
  onExport: () => void
}

export const CostGroupTable: React.FC<Props> = ({
  allRows, pageData, currentPage, totalPages, rowsPerPage, onPageChange,
  selectedId, showImport, loading, error, successMsg, extraAmountCols,
  onSelectRow, onUpdateRow, onAddRow, onAddAmountCol, onDelete, onClearAll,
  onSave, onImport, onExport,
}) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const greenCount = allRows.filter(r => r.flag === 'Green Flag').length
  const activeRow = allRows.find(r => r.id === selectedId)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4 inline-block">
            Cost Group Entries
          </h2>
          <span className="ml-3 text-xs text-gray-500">
            Total: <strong>{allRows.length}</strong> |
            Complete: <strong className="text-green-600">{greenCount}</strong> |
            Incomplete: <strong className="text-red-500">{allRows.length - greenCount}</strong>
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {showImport && (
            <>
              <input ref={fileRef} type="file" accept=".csv" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) onImport(f); if (fileRef.current) fileRef.current.value = '' }} />
              <button onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600">
                📁 Upload CSV
              </button>
            </>
          )}
          <button onClick={onAddRow}
            className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
            ➕ Add Row
          </button>
          {/* Always show Export button */}
          <button onClick={onExport}
            className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
            ⬇ Export CSV
          </button>
          {/* Add Amount Column button — always visible */}
          <button onClick={onAddAmountCol}
            className="px-3 py-1.5 text-xs bg-orange-500 text-white rounded hover:bg-orange-600">
            💰 Add Amount
          </button>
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
      <div className="w-full">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold w-24">GL Code</th>
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold w-40">GL Description</th>
              <DropdownHeader
                activeId={selectedId}
                activeCostGroup={activeRow?.cost_group || ''}
                onHead1Select={(id, value) => onUpdateRow(id, 'head1', value)}
                onHead2Select={(id, value) => onUpdateRow(id, 'head2', value)}
                onCostGroupSelect={(id, value) => {
                  onUpdateRow(id, 'cost_group', value)
                  if (value !== 'Utilities consumed') {
                    onUpdateRow(id, 'sub_cost_group', '')
                  }
                }}
                onSubCostGroupSelect={(id, value) => onUpdateRow(id, 'sub_cost_group', value)}
              />
              {/* Base Amount */}
              <th className="border border-gray-200 px-2 py-2 text-left text-orange-600 font-semibold w-24 bg-orange-50">
                Amount
              </th>
              {/* Extra Amount Columns */}
              {extraAmountCols.map((col, i) => (
                <th key={i} className="border border-gray-200 px-2 py-2 text-left text-orange-600 font-semibold w-24 bg-orange-50">
                  {col}
                </th>
              ))}
              <th className="border border-gray-200 px-2 py-2 text-center text-blue-600 font-semibold w-12">Flag</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={8 + extraAmountCols.length} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                  No entries yet.
                </td>
              </tr>
            ) : pageData.map(row => (
              <tr key={row.id}
                onClick={() => onSelectRow(row.id)}
                className={`cursor-pointer transition-colors
                  ${selectedId === row.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}`}>

                {/* GL Code */}
                <td className="border border-gray-200 px-1 py-1" onClick={e => e.stopPropagation()}>
                  <input type="text" value={row.gl_code}
                    onChange={e => onUpdateRow(row.id, 'gl_code', e.target.value)}
                    className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
                    placeholder="GL Code" />
                </td>

                {/* GL Desc */}
                <td className="border border-gray-200 px-1 py-1" onClick={e => e.stopPropagation()}>
                  <input type="text" value={row.gl_desc}
                    onChange={e => onUpdateRow(row.id, 'gl_desc', e.target.value)}
                    className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
                    placeholder="GL Description" />
                </td>

                {/* Head 1 — set by dropdown */}
                <td className="border border-gray-200 px-2 py-1 text-xs min-w-28">
                  {row.head1 || <span className="text-gray-300">—</span>}
                </td>

                {/* Head 2 */}
                <td className="border border-gray-200 px-2 py-1 text-xs min-w-28">
                  {row.head2 || <span className="text-gray-300">—</span>}
                </td>

                {/* Cost Group */}
                <td className="border border-gray-200 px-2 py-1 text-xs min-w-36">
                  {row.cost_group || <span className="text-gray-300">—</span>}
                </td>

                {/* Sub Cost Group */}
                <td className="border border-gray-200 px-2 py-1 text-xs min-w-28">
                  {row.sub_cost_group || <span className="text-gray-300">—</span>}
                </td>

                {/* Base Amount */}
                <td className="border border-gray-200 px-1 py-1 bg-orange-50" onClick={e => e.stopPropagation()}>
                  <input type="number" value={row.amount}
                    onChange={e => onUpdateRow(row.id, 'amount', e.target.value)}
                    className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-yellow-50 rounded"
                    placeholder="0.00" />
                </td>

                {/* Extra Amount Columns */}
                {extraAmountCols.map((_, i) => {
                  const fieldKey = `amount_${i + 2}` as keyof CostGroupRow
                  return (
                    <td key={i} className="border border-gray-200 px-1 py-1 bg-orange-50" onClick={e => e.stopPropagation()}>
                      <input type="number"
                        value={(row[fieldKey] as string) || ''}
                        onChange={e => onUpdateRow(row.id, fieldKey, e.target.value)}
                        className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-yellow-50 rounded"
                        placeholder="0.00" />
                    </td>
                  )
                })}

                {/* Flag */}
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
        <button onClick={onDelete}
          className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600">
          Delete Selected
        </button>
        <button onClick={onSave} disabled={loading}
          className="px-6 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 font-medium">
          {loading ? '⏳ Saving...' : '💾 Save to Database'}
        </button>
      </div>
    </div>
  )
}