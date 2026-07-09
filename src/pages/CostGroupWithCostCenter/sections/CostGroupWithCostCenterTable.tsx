import React, { useRef } from 'react'
import type { CostGroupWithCostCenterRow } from '../../../types/costGroupWithCostCenter'
import { Pagination } from '../../../components/ui/Pagination'
import { CostGroupDropdownHeader } from './CostGroupDropdownHeader'

interface Props {
  allRows: CostGroupWithCostCenterRow[]
  pageData: CostGroupWithCostCenterRow[]
  currentPage: number
  totalPages: number
  rowsPerPage: number
  onPageChange: (p: number) => void
  selectedId: string | null
  showImport: boolean
  loading: boolean
  error: string
  successMsg: string
  extraCols: string[]
  onSelectRow: (id: string) => void
  onUpdateRow: (id: string, field: keyof CostGroupWithCostCenterRow, value: string) => void
  onAddRow: () => void
  onAddExtraCol: () => void
  onDelete: () => void
  onClearAll: () => void
  onSave: () => void
  onImport: (file: File) => void
  onExport: () => void
}

export const CostGroupWithCostCenterTable: React.FC<Props> = ({
  allRows,
  pageData,
  currentPage,
  totalPages,
  rowsPerPage,
  onPageChange,
  selectedId,
  showImport,
  loading,
  error,
  successMsg,
  extraCols,
  onSelectRow,
  onUpdateRow,
  onAddRow,
  onAddExtraCol,
  onDelete,
  onClearAll,
  onSave,
  onImport,
  onExport,
}) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const greenCount = allRows.filter((r) => r.flag === 'Green Flag').length
  const activeRow = allRows.find((r) => r.id === selectedId)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4 inline-block">
            Cost Group with Cost Center Entries
          </h2>
          <span className="ml-3 text-xs text-gray-500">
            Total: <strong>{allRows.length}</strong> | Complete:{' '}
            <strong className="text-green-600">{greenCount}</strong> | Incomplete:{' '}
            <strong className="text-red-500">{allRows.length - greenCount}</strong>
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {showImport ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) onImport(f)
                  if (fileRef.current) fileRef.current.value = ''
                }}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                📁 Upload CSV
              </button>
              <button onClick={onExport} className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
                ⬇ Export CSV
              </button>
            </>
          ) : (
            <button onClick={onAddRow} className="px-3 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600">
              ➕ Add Row
            </button>
          )}
          <button onClick={onAddExtraCol} className="px-3 py-1.5 text-xs bg-orange-500 text-white rounded hover:bg-orange-600">
            ➕ Add Extra Column
          </button>
          <button onClick={onClearAll} className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
            🗑 Clear All
          </button>
        </div>
      </div>

      {successMsg && <div className="mb-3 px-3 py-2 bg-green-100 text-green-700 rounded text-sm">{successMsg}</div>}
      {error && <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold">Cost Center Code</th>
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold">Cost Center Name</th>
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold">Cost Center Head</th>
              <th className="border border-gray-200 px-2 py-2 text-left text-blue-600 font-semibold">Cost Center Dept</th>
              <CostGroupDropdownHeader
                activeId={selectedId}
                activeCostGroup={activeRow?.cost_group || ''}
                onCostGroupSelect={(id, value) => {
                  onUpdateRow(id, 'cost_group', value)
                  if (value !== 'Utilities consumed') {
                    onUpdateRow(id, 'sub_cost_group', '')
                  }
                }}
                onSubCostGroupSelect={(id, value) => onUpdateRow(id, 'sub_cost_group', value)}
              />
              {extraCols.map((col, i) => (
                <th key={i} className="border border-gray-200 px-2 py-2 text-left text-orange-600 font-semibold bg-orange-50">
                  {col}
                </th>
              ))}
              <th className="border border-gray-200 px-2 py-2 text-center text-blue-600 font-semibold">Flag</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={7 + extraCols.length} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                  No entries yet.
                </td>
              </tr>
            ) : (
              pageData.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onSelectRow(row.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedId === row.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'
                  }`}
                >
                  {(['cost_center_code', 'cost_center_name', 'cost_center_head', 'cost_center_dept'] as (keyof CostGroupWithCostCenterRow)[]).map(
                    (field) => (
                    <td key={field} className="border border-gray-200 px-1 py-1" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={String(row[field] || '')}
                        onChange={(e) => onUpdateRow(row.id, field, e.target.value)}
                        className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-blue-50 rounded"
                      />
                    </td>
                    )
                  )}

                  <td className="border border-gray-200 px-2 py-1 text-xs min-w-36">
                    {row.cost_group || <span className="text-gray-300">-</span>}
                  </td>

                  <td className="border border-gray-200 px-2 py-1 text-xs min-w-32">
                    {row.sub_cost_group || <span className="text-gray-300">-</span>}
                  </td>

                  {extraCols.map((_col, i) => {
                    const key = `extra_${i + 1}` as keyof CostGroupWithCostCenterRow
                    return (
                      <td key={i} className="border border-gray-200 px-1 py-1 bg-orange-50" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={String(row[key] || '')}
                          onChange={(e) => onUpdateRow(row.id, key, e.target.value)}
                          className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none focus:bg-yellow-50 rounded"
                        />
                      </td>
                    )
                  })}

                  <td className="border border-gray-200 px-2 py-1 text-center">
                    <span className={`inline-block w-7 h-4 rounded ${row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-400'}`} />
                  </td>
                </tr>
              ))
            )}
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

      <div className="flex justify-between items-center mt-4">
        <button onClick={onDelete} className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600">
          Delete Selected
        </button>
        <button
          onClick={onSave}
          disabled={loading}
          className="px-6 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 font-medium"
        >
          {loading ? '⏳ Saving...' : '💾 Save to Database'}
        </button>
      </div>
    </div>
  )
}
