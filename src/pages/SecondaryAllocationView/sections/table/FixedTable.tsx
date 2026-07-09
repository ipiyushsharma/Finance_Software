import React, { useState, useEffect, useRef } from 'react'
import { COST_GROUP_HIERARCHY } from '../../../../data/hierarchies'

const COST_GROUP_OPTIONS = Object.keys(COST_GROUP_HIERARCHY)

interface ParentRow {
  code: string
  name: string
  base: string
  amount: number
  head: string
  costGroup: string
}

interface ChildCC {
  code: string
  name: string
  dept: string
  head: string
  columnTotal: number
}

interface FixedTableProps {
  parentRows: ParentRow[]
  allChildCCs: ChildCC[]
  formatCurrency: (amount: number, full?: boolean) => string
  fixedTableRef: React.RefObject<HTMLDivElement | null>
  fixedTheadRef: React.RefObject<HTMLTableSectionElement | null>
  fixedTbodyRef: React.RefObject<HTMLTableSectionElement | null>
  onFixedScroll: () => void
  selectedRowIndex: number | null
  onSelectRow: (rowIndex: number | null) => void
  onCostGroupChange: (rowIndex: number, value: string) => void
  finalDistributions: Record<string, Record<string, number>>
  costGroupFilter: string
  onCostGroupFilterChange: (value: string) => void
  uniqueCostGroups: string[]
}

export const FixedTable: React.FC<FixedTableProps> = ({
  parentRows,
  allChildCCs,
  formatCurrency,
  fixedTableRef,
  fixedTheadRef,
  fixedTbodyRef,
  onFixedScroll,
  selectedRowIndex,
  onSelectRow,
  onCostGroupChange,
  finalDistributions,
  costGroupFilter,
  onCostGroupFilterChange,
  uniqueCostGroups,
}) => {
  let deptRowTotal = 0
  allChildCCs.forEach(cc => { deptRowTotal += cc.columnTotal })

  let grandTotal = 0
  parentRows.forEach(p => { grandTotal += p.amount })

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
    setHeaderDropdownOpen(false)
    setExpandedCategory(null)
    setCustomInput(null)
    
    if (selectedRowIndex !== null) {
      setTimeout(() => {
        onCostGroupChange(selectedRowIndex, value)
      }, 0)
    }
  }

  const handleCellClick = (rowIndex: number) => {
    onSelectRow(rowIndex)
  }

  const toggleExpandCategory = (cg: string) => {
    setExpandedCategory(prev => (prev === cg ? null : cg))
    setCustomInput(null)
  }

  const handleCustomSave = () => {
    if (!customInput || !customInput.value.trim() || selectedRowIndex === null) return
    const val = customInput.value.trim()
    setCustomInput(null)
    setHeaderDropdownOpen(false)
    setExpandedCategory(null)
    
    setTimeout(() => {
      onCostGroupChange(selectedRowIndex, val)
    }, 0)
  }

  return (
    <div
      ref={fixedTableRef}
      onScroll={onFixedScroll}
      className="overflow-y-auto overflow-x-hidden z-10 custom-scrollbar"
      style={{ maxHeight: '530px', minWidth: '700px', width: '700px' }}
    >
      <table className="w-full text-left text-xs border-collapse" style={{ tableLayout: 'fixed' }}>
        <thead ref={fixedTheadRef} className="sticky top-0 bg-white z-20">
          <tr className="bg-green-600 text-white">
            <th className="border border-gray-300 px-2 py-2 font-semibold text-left" style={{ width: 100 }}>Head</th>
            <th className="border border-gray-300 px-2 py-2 font-semibold text-left" style={{ width: 100 }}>Code</th>
            <th className="border border-gray-300 px-2 py-2 font-semibold text-left" style={{ width: 150 }}>Name</th>
            <th className="border border-gray-300 px-2 py-2 font-semibold text-left" style={{ width: 100 }}>Base</th>
            <th className="relative border border-gray-300 px-2 py-2 font-semibold text-left" style={{ width: 150 }}>
              <div className="flex items-center gap-1">
                <span>Cost Group</span>
                <button
                  disabled={selectedRowIndex === null}
                  onClick={() => {
                    setHeaderDropdownOpen(prev => !prev)
                    setExpandedCategory(null)
                    setCustomInput(null)
                  }}
                  className={`px-1.5 py-0.5 text-xs rounded font-semibold transition-colors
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
                            ${selectedRowIndex !== null && parentRows[selectedRowIndex]?.costGroup === cg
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
                                  ${selectedRowIndex !== null && parentRows[selectedRowIndex]?.costGroup === sub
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
                </div>
              )}
            </th>
            <th className="border border-gray-300 px-2 py-2 font-semibold text-right" style={{ width: 100 }}>Amount</th>
          </tr>
          {[0, 1, 2, 3].map((sIndex) => (
            <tr key={sIndex} className={sIndex === 3 ? 'bg-green-700' : 'bg-green-400'}>
              {[0, 1, 2, 3, 4, 5].map((j) => (
                <th
                  key={j}
                  className={`border border-green-300 px-2 py-1 ${sIndex === 3 ? 'bg-green-700' : 'bg-green-400'}`}
                  style={{ height: 28 }}
                >
                  {sIndex === 1 && j === 4 ? (
                    <select
                      value={costGroupFilter}
                      onChange={e => onCostGroupFilterChange(e.target.value)}
                      className="w-full bg-green-500 text-white text-[10px] rounded border border-green-300 focus:outline-none"
                    >
                      <option value="">All Cost Groups</option>
                      {uniqueCostGroups.map(cg => (
                        <option key={cg} value={cg} className="text-black bg-white">{cg}</option>
                      ))}
                      {costGroupFilter && (
                         <option value="" className="text-red-500 bg-white font-bold">✖ Clear Filter</option>
                      )}
                    </select>
                  ) : null}
                  {sIndex === 3 && j === 5 ? (
                    <span className="text-white font-bold">{formatCurrency(deptRowTotal)}</span>
                  ) : null}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody ref={fixedTbodyRef}>
          {(() => {
            let runningTotal = deptRowTotal
            return parentRows.map((parent, rIdx) => {
              return (
                <React.Fragment key={parent.code}>
                  <tr
                    className={`hover:bg-gray-50 ${
                      selectedRowIndex === rIdx ? 'ring-2 ring-blue-400 bg-blue-50' : (rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50')
                    }`}
                    style={{ height: 32 }}
                  >
                    <td className="px-2 py-0 border border-gray-200 truncate" style={{ height: 32 }}>{parent.head}</td>
                    <td className="px-2 py-0 border border-gray-200 font-mono truncate" style={{ height: 32 }}>{parent.code}</td>
                    <td className="px-2 py-0 border border-gray-200 truncate" style={{ height: 32 }} title={parent.name}>{parent.name}</td>
                    <td className="px-2 py-0 border border-gray-200 truncate" style={{ height: 32 }}>{parent.base}</td>
                    <td
                      className="px-2 py-0 border border-gray-200 cursor-pointer hover:bg-blue-100 transition-colors truncate"
                      style={{ height: 32 }}
                      onClick={() => handleCellClick(rIdx)}
                    >
                      <span className={parent.costGroup ? '' : 'text-gray-400 italic'}>
                        {parent.costGroup || 'Click to select, then use ▾'}
                      </span>
                    </td>
                    <td className="px-2 py-0 border border-gray-200 text-right font-medium" style={{ height: 32 }}>
                      {(() => {
                        const dist = finalDistributions[parent.code] || {}
                        const rowTotal = allChildCCs.reduce((sum, cc) => sum + (dist[cc.code] || 0), 0)
                        return formatCurrency(rowTotal)
                      })()}
                    </td>
                  </tr>
                  <tr className="bg-gray-50 border-b-2 border-gray-300" style={{ height: 32 }}>
                    <td colSpan={4} className="px-2 py-0" style={{ height: 32 }}></td>
                    <td className="px-2 py-0 text-right text-xs" style={{ height: 32 }}>↳ Running Total {rIdx + 1}</td>
                    <td className="px-2 py-0 text-right font-bold text-xs" style={{ height: 32 }}>
                      {(() => {
                        const dist = finalDistributions[parent.code] || {}
                        const rowTotal = allChildCCs.reduce((sum, cc) => sum + (dist[cc.code] || 0), 0)
                        // If rowTotal is 0, runningTotal stays the same
                        runningTotal += rowTotal
                        return formatCurrency(runningTotal)
                      })()}
                    </td>
                  </tr>
                </React.Fragment>
              )
            })
          })()}
        </tbody>
        <tfoot className="sticky bottom-0 z-10 bg-yellow-50 font-bold">
          <tr className="border-t-2 border-yellow-400">
            <td colSpan={5} className="border border-gray-300 px-2 py-2 text-xs text-right text-blue-700">Grand Total</td>
            <td className="border border-gray-300 px-2 py-2 text-xs text-right text-blue-700">{formatCurrency(deptRowTotal)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}