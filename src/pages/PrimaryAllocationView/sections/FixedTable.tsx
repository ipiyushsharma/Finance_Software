// Path: src/pages/PrimaryAllocationView/sections/FixedTable.tsx
// ============================================================

import React from 'react'
import type { FixedRow } from '../../../types/primaryAllocationView'

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

interface Props {
  rows: FixedRow[]
  grandAmount: number
  tableRef: React.RefObject<HTMLDivElement | null>
  onScroll: () => void
}

export const FixedTable: React.FC<Props> = ({ rows, grandAmount, tableRef, onScroll }) => (
  <div
    ref={tableRef}
    onScroll={onScroll}
    className="overflow-y-auto"
    style={{ maxHeight: '520px', minWidth: '620px', width: '625px' }}
  >
    <table className="border-collapse text-xs w-full" style={{ tableLayout: 'fixed' }}>
      <thead className="sticky top-0 z-10">
        <tr className="bg-green-600 text-white">
          <th className="border border-gray-300 px-2 py-2 text-left font-semibold" style={{ width: 120 }}>GL Code</th>
          <th className="border border-gray-300 px-2 py-2 text-left font-semibold" style={{ width: 220 }}>A/C Description</th>
          <th className="border border-gray-300 px-2 py-2 text-left font-semibold" style={{ width: 140 }}>A/C Group</th>
          <th className="border border-gray-300 px-2 py-2 text-right font-semibold" style={{ width: 120 }}>Amount</th>
        </tr>
        {/* 4 empty sub-header rows to match scrollable table */}
        {[1,2,3,4].map(i => (
          <tr key={i} className="bg-green-400">
            {[1,2,3,4].map(j => (
              <th key={j} className="border border-green-300 px-2 py-1" style={{ height: 28 }} />
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.originalIndex ?? i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} style={{ height: 32 }}>
            <td className="border border-gray-200 px-2 py-0 font-mono text-xs truncate" style={{ height: 32 }}>{row.gl_code}</td>
            <td className="border border-gray-200 px-2 py-0 text-xs truncate" style={{ height: 32 }} title={row.account_description}>
              {row.account_description}
            </td>
            <td className="border border-gray-200 px-2 py-0 text-xs" style={{ height: 32 }}>{row.account_group}</td>
            <td className="border border-gray-200 px-2 py-0 text-xs text-right font-medium" style={{ height: 32 }}>{fmt(row.amount)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="sticky bottom-0 z-10 bg-yellow-50 font-bold">
        <tr className="border-t-2 border-yellow-400">
          <td colSpan={3} className="border border-gray-300 px-2 py-2 text-xs text-blue-700">Grand Total</td>
          <td className="border border-gray-300 px-2 py-2 text-xs text-right text-blue-700">{fmt(grandAmount)}</td>
        </tr>
      </tfoot>
    </table>
  </div>
)