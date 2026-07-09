// Path: src/pages/PrimaryAllocation/sections/AllocateBaseTable.tsx
// ============================================================

import React from 'react'
import type { GLLedgerRow, AllocationBase } from '../../../types/primaryAllocation'
import { Pagination } from '../../../components/ui/Pagination'

const BASE_OPTIONS: AllocationBase[] = [
  'Production Cost', 'Asset Value', 'Machine Hour',
  'Labour Hour', 'Connected Load', 'Area Occupied', 'Number of Manpower',
]

interface Props {
  allRows: GLLedgerRow[]
  pageData: GLLedgerRow[]
  currentPage: number
  totalPages: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onBaseSelect: (gl_code: string, base: AllocationBase) => void
  onEdit: (gl_code: string) => void
  loading: boolean
  plantFilter: string
  setPlantFilter: (plant: string) => void
}

export const AllocateBaseTable: React.FC<Props> = ({
  allRows, pageData, currentPage, totalPages, rowsPerPage, onPageChange,
  onBaseSelect, onEdit, loading,
  plantFilter, setPlantFilter,
}) => {
  const assignedCount = allRows.filter(r => r.base).length

  const uniquePlants = React.useMemo(() => {
    const plants = new Set<string>()
    allRows.forEach(r => {
      if (r.source_locations) {
        r.source_locations.split(',').forEach(p => plants.add(p.trim()))
      }
    })
    return Array.from(plants).sort()
  }, [allRows])

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4 inline-block">
            GL Ledger — Allocate Base
          </h2>
          <span className="ml-3 text-xs text-gray-500">
            Total: <strong>{allRows.length}</strong> |
            Assigned: <strong className="text-green-600">{assignedCount}</strong> |
            Pending: <strong className="text-orange-500">{allRows.length - assignedCount}</strong>
          </span>
        </div>
      </div>

      {loading && <div className="text-center py-10 text-gray-400">Loading GL Ledger data...</div>}

      {!loading && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['#', 'GL Code', 'GL Description', 'Amount', 'Allocation Base', 'Flag', 'Source', 'Action'].map(h => (
                    <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold text-xs whitespace-nowrap">
                      {h === 'Source' ? (
                        <div className="flex flex-col gap-1">
                          <span>{h}</span>
                          <select 
                            value={plantFilter} 
                            onChange={e => setPlantFilter(e.target.value)}
                            className="p-0.5 text-[9px] text-gray-600 bg-white border border-gray-200 rounded outline-none font-normal"
                          >
                            <option value="">All Plants</option>
                            {uniquePlants.map(p => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                      ) : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                      No GL Ledger data found. Please save GL Ledger first.
                    </td>
                  </tr>
                ) : pageData.map((row, idx) => (
                  <tr key={row.gl_code}
                    className={`transition-colors ${row.base ? 'bg-green-50 hover:bg-green-100' : 'hover:bg-gray-50'}`}>
                    {/* Row number */}
                    <td className="border border-gray-200 px-3 py-2 text-xs text-gray-400">
                      {(currentPage - 1) * rowsPerPage + idx + 1}
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-xs font-mono">{row.gl_code}</td>
                    <td className="border border-gray-200 px-3 py-2 text-xs max-w-xs truncate">{row.account_description}</td>
                    <td className="border border-gray-200 px-3 py-2 text-xs text-right font-medium">{row.amount}</td>

                    {/* Base dropdown */}
                    <td className="border border-gray-200 px-2 py-1" onClick={e => e.stopPropagation()}>
                      <select value={row.base}
                        onChange={e => onBaseSelect(row.gl_code, e.target.value as AllocationBase)}
                        className="w-full p-1.5 border border-gray-200 rounded text-xs
                          focus:ring-2 focus:ring-blue-400 outline-none bg-white">
                        <option value="">Select Base</option>
                        {BASE_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </td>

                    {/* Flag */}
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      <span className={`inline-block w-7 h-4 rounded
                        ${row.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-300'}`} />
                    </td>

                    {/* Source Plants */}
                    <td className="border border-gray-200 px-3 py-2 text-xs text-gray-500 max-w-[150px] truncate" 
                        title={row.source_locations || ''}>
                      {row.source_locations || '-'}
                    </td>

                    {/* Edit */}
                    <td className="border border-gray-200 px-2 py-1 text-center">
                      <button onClick={() => onEdit(row.gl_code)} disabled={!row.base}
                        className="px-3 py-1 text-xs bg-blue-500 text-white rounded
                          hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        Edit
                      </button>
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
        </>
      )}
    </div>
  )
}