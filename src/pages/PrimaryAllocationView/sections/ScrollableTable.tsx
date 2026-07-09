// Path: src/pages/PrimaryAllocationView/sections/ScrollableTable.tsx
// ============================================================

import React, { useState, useEffect, useRef } from 'react'
import type { CCHeader, HeadGroup, ScrollableRow } from '../../../types/primaryAllocationView'
import { COST_GROUP_HIERARCHY } from '../../../data/hierarchies'

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

const COST_GROUP_OPTIONS = Object.keys(COST_GROUP_HIERARCHY)

interface Props {
  rows: ScrollableRow[]
  headers: CCHeader[]
  headGroups: HeadGroup[]
  grandTotals: { cc: Record<string, number>; total: number }
  tableRef: React.RefObject<HTMLDivElement | null>
  onScroll: () => void
  onAdjustmentChange: (rowIndex: number, value: string) => void
  onCostGroupChange: (rowIndex: number, value: string) => void
  selectedRowIndex: number | null
  onSelectRow: (rowIndex: number | null) => void
  costGroupFilter: string
  onCostGroupFilterChange: (value: string) => void
  uniqueCostGroups: string[]
  headColors: Record<string, string>
  getHeadColor: (head: string) => string
}

export const ScrollableTable: React.FC<Props> = ({
  rows, headers, headGroups, grandTotals,
  tableRef, onScroll, onAdjustmentChange,
  onCostGroupChange, selectedRowIndex, onSelectRow,
  costGroupFilter, onCostGroupFilterChange, uniqueCostGroups,
  headColors, getHeadColor
}) => {
  const CC_W = 110  // px per cost center column

  // ── Header dropdown state ──────────────────────────────────
  const [headerDropdownOpen, setHeaderDropdownOpen] = useState(false)
  const headerDropdownRef = useRef<HTMLDivElement>(null)

  // ── Expanded category (for sub-items like Utilities consumed) ──
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  // ── Custom "Add New" input ─────────────────────────────────
  const [customInput, setCustomInput] = useState<{ parent: string; value: string } | null>(null)

  // Close header dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (headerDropdownRef.current && !headerDropdownRef.current.contains(e.target as Node)) {
        setHeaderDropdownOpen(false)
        setExpandedCategory(null)
        setCustomInput(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleHeaderCgSelect = (value: string) => {
    if (selectedRowIndex !== null) {
      onCostGroupChange(selectedRowIndex, value)
    }
    setHeaderDropdownOpen(false)
    setExpandedCategory(null)
    setCustomInput(null)
  }

  const handleCellClick = (rowIndex: number) => {
    onSelectRow(rowIndex)
    // Do NOT open dropdown — user must click header ▾ button
  }

  const toggleExpandCategory = (cg: string) => {
    setExpandedCategory(prev => (prev === cg ? null : cg))
    setCustomInput(null)
  }

  const handleCustomSave = () => {
    if (!customInput || !customInput.value.trim() || selectedRowIndex === null) return
    onCostGroupChange(selectedRowIndex, customInput.value.trim())
    setCustomInput(null)
    setHeaderDropdownOpen(false)
    setExpandedCategory(null)
  }

  return (
    <div
      ref={tableRef}
      onScroll={onScroll}
      className="overflow-auto flex-1"
      style={{ maxHeight: '535px' }}
    >
      <table className="border-collapse text-xs" style={{ tableLayout: 'fixed', minWidth: 'max-content' }}>
        <thead className="sticky top-0 z-10">

          {/* Row 1 — Main headers: Alloc Base | Cost Group (with dropdown) | Head groups | Adj | Total | Checked */}
          <tr className="bg-green-600 text-white">
            <th className="border border-gray-300 px-2 py-1.5 font-semibold text-left text-xs" style={{ width: 120 }}>Allocation Base</th>
            <th className="relative border border-gray-300 px-2 py-1.5 font-semibold text-left text-xs" style={{ width: 160 }}>
              <div className="flex items-center gap-1">
                <span>Cost Group</span>
                <button
                  disabled={selectedRowIndex === null}
                  onClick={() => {
                    setHeaderDropdownOpen(prev => !prev)
                    setExpandedCategory(null)
                    setCustomInput(null)
                  }}
                  className={`ml-1 px-1.5 py-0.5 text-xs rounded font-semibold transition-colors
                    ${selectedRowIndex === null
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-700 text-white hover:bg-blue-900 cursor-pointer'}`}
                >
                  ▾
                </button>
              </div>
              {/* Header dropdown */}
              {headerDropdownOpen && (
                <div
                  ref={headerDropdownRef}
                  className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl
                    mt-1 max-h-64 overflow-y-auto min-w-64 text-left"
                  style={{ left: 0, top: '100%' }}
                >
                  {COST_GROUP_OPTIONS.map((cg, i) => {
                    const subItems = COST_GROUP_HIERARCHY[cg]
                    const hasSubItems = subItems && subItems.length > 0
                    const isExpanded = expandedCategory === cg

                    return (
                      <div key={i}>
                        {/* Main category row */}
                        <div
                          onClick={() => {
                            if (hasSubItems) {
                              toggleExpandCategory(cg)
                            } else {
                              handleHeaderCgSelect(cg)
                            }
                          }}
                          className={`flex items-center justify-between px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer
                            ${selectedRowIndex !== null && rows[selectedRowIndex]?.cost_group === cg
                              ? 'bg-blue-100 font-semibold text-blue-700'
                              : 'text-gray-700'}`}
                        >
                          <span>{cg}</span>
                          {hasSubItems && (
                            <span className="text-gray-400 ml-2">{isExpanded ? '▲' : '▼'}</span>
                          )}
                        </div>

                        {/* Sub-items (e.g., Utilities consumed children) */}
                        {hasSubItems && isExpanded && (
                          <div className="bg-gray-50 border-l-2 border-blue-200 ml-2">
                            {subItems.map((sub, si) => (
                              <div
                                key={si}
                                onClick={() => handleHeaderCgSelect(sub)}
                                className={`px-4 py-1 text-xs hover:bg-blue-100 cursor-pointer
                                  ${selectedRowIndex !== null && rows[selectedRowIndex]?.cost_group === sub
                                    ? 'bg-blue-100 font-semibold text-blue-700'
                                    : 'text-gray-600'}`}
                              >
                                {String.fromCharCode(97 + si)}&nbsp; {sub}
                              </div>
                            ))}

                            {/* Add New option */}
                            {customInput?.parent === cg ? (
                              <div className="px-4 py-1 flex gap-1 items-center">
                                <input
                                  autoFocus
                                  value={customInput.value}
                                  onChange={e => setCustomInput({ parent: cg, value: e.target.value })}
                                  onKeyDown={e => { if (e.key === 'Enter') handleCustomSave() }}
                                  className="flex-1 border rounded px-2 py-0.5 text-xs"
                                  placeholder="Enter new sub-item"
                                />
                                <button
                                  onClick={handleCustomSave}
                                  className="px-2 py-0.5 bg-blue-500 text-white rounded text-xs"
                                >
                                  ✓
                                </button>
                              </div>
                            ) : (
                              <div
                                onClick={() => setCustomInput({ parent: cg, value: '' })}
                                className="px-4 py-1 text-xs hover:bg-blue-100 cursor-pointer text-blue-600 font-semibold"
                              >
                                + Add New
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {/* Other Option */}
                  <div
                    onClick={() => {
                      const val = window.prompt('Enter Custom Cost Group:')
                      if (val && val.trim()) {
                        handleHeaderCgSelect(val.trim())
                      }
                    }}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-bold border-t border-gray-100"
                  >
                    Other
                  </div>
                </div>
              )}
            </th>
            {headGroups.map(g => (
              <th key={g.head}
                colSpan={g.cost_centres.length}
                className="border border-gray-300 px-2 py-2 font-bold text-center"
                style={{
                  minWidth: g.cost_centres.length * CC_W,
                  backgroundColor: getHeadColor(g.head) || '#15803d'
                }}>
                {g.head}
              </th>
            ))}
            <th className="border border-gray-300 px-2 py-1.5 font-semibold text-center text-xs" style={{ width: 75 }}>Adjustment</th>
            <th className="border border-gray-300 px-2 py-1.5 font-semibold text-center text-xs" style={{ width: 80 }}>Total</th>
            <th className="border border-gray-300 px-2 py-1.5 font-semibold text-center text-xs" style={{ width: 70 }}>Checked</th>
          </tr>

          {/* Row 2 — CC Codes */}
          <tr className="bg-green-400 text-white">
            <th className="border border-green-300 px-2 py-1" style={{ height: 28 }} />
            <th className="border border-green-300 px-1 py-1">
              <select
                value={costGroupFilter}
                onChange={e => onCostGroupFilterChange(e.target.value)}
                className="w-full bg-green-500 text-white text-[10px] rounded border border-green-300 focus:outline-none"
              >
                <option value="">All Cost Groups (Filter)</option>
                {uniqueCostGroups.map(cg => (
                  <option key={cg} value={cg} className="text-black bg-white">{cg}</option>
                ))}
                {costGroupFilter && (
                   <option value="" className="text-red-500 bg-white font-bold">✖ Clear Filter</option>
                )}
              </select>
            </th>
            {headers.map(cc => {
              const bgColor = getHeadColor(cc.head) || '#4ade80'
              return (
                <th key={cc.code} className="border border-white/20 px-2 py-1 text-center text-xs font-semibold"
                  style={{ width: CC_W, backgroundColor: bgColor }}>
                  {cc.code}
                </th>
              )
            })}
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
          </tr>

          {/* Row 3 — CC Names */}
          <tr className="bg-green-400 text-white">
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
            {headers.map(cc => {
              const bgColor = getHeadColor(cc.head) || '#4ade80'
              return (
                <th key={cc.code} className="border border-white/20 px-1 py-1.5 text-center text-xs font-normal truncate"
                  style={{ width: CC_W, maxWidth: CC_W, backgroundColor: bgColor }}>
                  <span title={cc.name} className="block truncate">{cc.name}</span>
                </th>
              )
            })}
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
          </tr>

          {/* Row 4 — Dept */}
          <tr className="bg-green-400 text-white">
            <th className="border border-green-300 px-2 py-1" />
            <th className="border border-green-300 px-2 py-1" />
            {headers.map(cc => {
              const bgColor = getHeadColor(cc.head) || '#4ade80'
              return (
                <th key={cc.code} className="border border-white/20 px-1 py-1 text-center text-xs font-normal truncate"
                  style={{ width: CC_W, backgroundColor: bgColor }}>
                  <span title={cc.dept} className="block truncate">{cc.dept}</span>
                </th>
              )
            })}
            <th className="border border-slate-500 px-2 py-1" />
            <th className="border border-slate-500 px-2 py-1" />
            <th className="border border-slate-500 px-2 py-1" />
          </tr>

          {/* Row 5 — Column Totals */}
          <tr className="bg-green-800 text-white">
            <th className="border border-green-700 px-2 py-1" />
            <th className="border border-green-700 px-2 py-1" />
            {headers.map(cc => {
              const bgColor = getHeadColor(cc.head) || '#166534'
              return (
                <th key={cc.code}
                  className="border border-white/10 px-1 py-1.5 text-center text-xs font-bold"
                  style={{ width: CC_W, backgroundColor: bgColor }}>
                  {cc.column_total !== 0 ? fmt(cc.column_total) : ''}
                </th>
              )
            })}
            <th className="border border-green-700 px-2 py-1" />
            <th className="border border-green-700 px-2 py-1" />
            <th className="border border-green-700 px-2 py-1" />
          </tr>
        </thead>

        <tbody>
          {rows.map((row, i) => {
            const idx = row.originalIndex ?? i
            return (
              <tr
                key={idx}
                className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${
                  selectedRowIndex === idx ? 'ring-2 ring-blue-400 bg-blue-50' : ''
                }`}
                style={{ height: 32 }}
              >
                <td className="border border-gray-200 px-2 py-0 text-xs" style={{ height: 32 }}>{row.allocation_base}</td>

                {/* Cost Group — clickable to select row only */}
                <td
                  className="relative border border-gray-200 px-2 py-0 text-xs cursor-pointer hover:bg-blue-100 transition-colors"
                  style={{ height: 32 }}
                  onClick={() => handleCellClick(idx)}
                >
                  <span className={row.cost_group ? '' : 'text-gray-400 italic'}>
                    {row.cost_group || 'Click to select, then use ▾'}
                  </span>
                </td>

              {/* CC amount cells */}
              {headers.map(cc => {
                const baseColor = headColors[cc.head] || '#ffffff'
                return (
                  <td key={cc.code}
                    className="border border-gray-200 px-2 py-1.5 text-xs text-right transition-colors hover:bg-opacity-30"
                    style={{ width: CC_W, backgroundColor: baseColor + '15' }}> {/* 15 is ~8% opacity hex */}
                    {(row.cc_amounts[cc.code] ?? 0) !== 0 ? fmt(row.cc_amounts[cc.code] ?? 0) : '0.00'}
                  </td>
                )
              })}

              {/* Adjustment — editable */}
                <td className="border border-gray-200 px-1 py-0 bg-yellow-50" style={{ height: 32 }}>
                  <input
                    type="number"
                    step="0.01"
                    value={row.adjustment}
                    onChange={e => onAdjustmentChange(idx, e.target.value)}
                  className="w-full px-1.5 py-1 text-xs text-right bg-transparent border-0
                    focus:outline-none focus:bg-yellow-100 rounded"
                  placeholder="0.00"
                />
              </td>

              {/* Total */}
              <td className="border border-gray-200 px-2 py-0 text-xs text-right font-medium bg-gray-50" style={{ height: 32 }}>
                {fmt(row.total)}
              </td>

              {/* Checked */}
              <td className={`border border-gray-200 px-2 py-1.5 text-xs text-center font-bold
                ${row.checked === 'Match' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {row.checked}
              </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot className="sticky bottom-0 z-10 bg-yellow-50 font-bold">
          <tr className="border-t-2 border-yellow-400">
            <td colSpan={2} className="border border-gray-300 px-2 py-2 text-xs text-blue-700">Grand Total</td>
            {headers.map(cc => {
              const bgColor = headColors[cc.head] || '#fef9c3' // fallback to yellow-50 (bg-yellow-50)
              return (
                <td key={cc.code}
                  className="border border-gray-300 px-2 py-2 text-xs text-right text-white font-medium"
                  style={{ backgroundColor: getHeadColor(cc.head) || '#fef9c3' }}>
                  {fmt(grandTotals.cc[cc.code] ?? 0)}
                </td>
              )
            })}
            <td className="border border-gray-300 px-2 py-2 bg-yellow-50" />
            <td className="border border-gray-300 px-2 py-2 text-xs text-right text-blue-700">
              {fmt(grandTotals.total)}
            </td>
            <td className={`border border-gray-300 px-2 py-2 text-xs text-center font-bold
              ${Math.abs(grandTotals.total - rows.reduce((s,r) => s + (parseFloat(String(r.adjustment||0))||0), 0) - grandTotals.total) < 0.01
                ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {grandTotals.total > 0 ? 'Match' : '—'}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}