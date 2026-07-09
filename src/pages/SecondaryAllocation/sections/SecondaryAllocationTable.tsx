// Path: src/pages/SecondaryAllocation/sections/SecondaryAllocationTable.tsx
// ============================================================

import React from 'react'
import type { AllocationBase } from '../../../types/secondaryAllocation'
import { Pagination } from '../../../components/ui/Pagination'

interface SecondaryAllocationRow {
  head: string
  code: string
  name: string
  dept: string
  amount: number
  base: string
  flag: 'Green Flag' | 'Red Flag'
}

interface SecondaryAllocationTableProps {
  allRows: SecondaryAllocationRow[]
  pageData: SecondaryAllocationRow[]
  loading: boolean
  error: string | null
  currentPage: number
  totalPages: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onBaseSelect: (code: string, base: AllocationBase) => void
  onEdit: (code: string) => void
  onDelete: (code: string) => void
}

const ALLOCATION_BASES: AllocationBase[] = [
  'Production Cost',
  'Asset Value',
  'Machine Hour',
  'Labour Hour',
  'Connected Load',
  'Area Occupied',
  'Number of Manpower',
]

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

export const SecondaryAllocationTable: React.FC<SecondaryAllocationTableProps> = ({
  allRows = [],
  pageData = [],
  loading,
  error,
  currentPage,
  totalPages,
  rowsPerPage,
  onPageChange,
  onBaseSelect,
  onEdit,
  onDelete,
}) => {
  const assignedCount = (allRows || []).filter(r => r.base).length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <span className="ml-3 text-gray-500">Loading cost centers…</span>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4 inline-block">
            Cost Centers — Secondary Allocation
          </h2>
          <span className="ml-3 text-xs text-gray-500">
            Total: <strong>{allRows.length}</strong> |
            Assigned: <strong className="text-green-600">{assignedCount}</strong> |
            Pending: <strong className="text-orange-500">{allRows.length - assignedCount}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50 sticky top-0">
              {['Head', 'Code', 'Name', 'Dept', 'Amount', 'Allocation Base', 'Flag', 'Action'].map(h => (
                <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={8} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                  No cost center data available. Please complete Primary Allocation first.
                </td>
              </tr>
            ) : pageData.map((row, idx) => (
              <tr key={row.code} className={`transition-colors ${row.base ? 'bg-green-50 hover:bg-green-100' : 'hover:bg-gray-50'}`}>
                <td className="border border-gray-200 px-3 py-2 text-xs text-gray-700">{row.head}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs font-mono">{row.code}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs max-w-xs truncate">{row.name}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs text-gray-500">{row.dept}</td>
                <td className="border border-gray-200 px-3 py-2 text-xs text-right font-medium">{formatCurrency(row.amount)}</td>
                <td className="border border-gray-200 px-2 py-1" onClick={e => e.stopPropagation()}>
                  <select
                    value={row.base}
                    onChange={e => onBaseSelect(row.code, e.target.value as AllocationBase)}
                    className="w-full p-1.5 border border-gray-200 rounded text-xs focus:ring-2 focus:ring-blue-400 outline-none bg-white"
                  >
                    <option value="">Select Base</option>
                    {ALLOCATION_BASES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </td>
                <td className="border border-gray-200 px-3 py-2 text-center">
                  <span className={`inline-block w-7 h-4 rounded ${row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-300'}`} />
                </td>
                <td className="border border-gray-200 px-2 py-1 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(row.code)}
                      disabled={row.flag !== 'Green Flag'}
                      className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(row.code)}
                      className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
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
    </div>
  )
}