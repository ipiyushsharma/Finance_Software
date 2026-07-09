// Path: src/pages/GLLedger/sections/GLTable.tsx
// ============================================================

import React, { useState, useEffect, useRef } from 'react'
import type { GLRow } from '../../../types/glLedger'
import type { AggregatedGLRow } from '../../../hooks/useGLLedger'
import { headingHierarchy, getHead2Options } from '../../../utils/glLedgerHelpers'

interface HeadDropdownProps {
  label: string
  options: { label: string; value: string; meta?: string }[]
  onSelect: (value: string, meta?: string) => void
}

const HeadDropdown: React.FC<HeadDropdownProps> = ({ label, options, onSelect }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!ref.current) return
      if (!(e.target instanceof Node)) return
      if (!ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen(o => !o)}
        className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded hover:bg-gray-200 whitespace-nowrap"
      >
        {label} ▼
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg min-w-max max-h-64 overflow-y-auto">
          {options.map(opt => (
            <div
              key={opt.value}
              onClick={() => { onSelect(opt.value, opt.meta); setOpen(false) }}
              className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer whitespace-nowrap"
            >
              {opt.label}
            </div>
          ))}
          <div
            onClick={() => { onSelect('__other__'); setOpen(false) }}
            className="px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50 cursor-pointer border-t"
          >
            + Other
          </div>
        </div>
      )}
    </div>
  )
}

// Helper to get financial year from period date
const getFinancialYear = (periodTo: string): { current: string; previous: string } => {
  if (!periodTo) {
    const today = new Date()
    const year = today.getFullYear()
    return {
      current: `${year}-${String(year + 1).slice(-2)}`,
      previous: `${year - 1}-${String(year).slice(-2)}`
    }
  }
  const date = new Date(periodTo)
  const year = date.getFullYear()
  // Financial year in India is April to March
  // If period ends in March, the FY is (year-1)-(year)
  // If period ends after March, the FY is (year)-(year+1)
  const month = date.getMonth() + 1
  let fyStart: number, fyEnd: number
  
  if (month <= 3) {
    // Period ends in Jan/Feb/Mar - this is end of FY (year-1)-(year)
    fyStart = year - 1
    fyEnd = year
  } else {
    // Period ends after March - this is within FY year-(year+1)
    fyStart = year
    fyEnd = year + 1
  }
  
  return {
    current: `${fyStart}-${String(fyEnd).slice(-2)}`,
    previous: `${fyStart - 1}-${String(fyEnd - 1).slice(-2)}`
  }
}

interface Props {
  pageData: GLRow[]
  allData: GLRow[]
  selectedIndex: number | null
  selectedRows: number[]
  currentPage: number
  rowsPerPage: number
  editMode: boolean
  grandTotal: number
  prevTotal: number
  isBalanced: boolean
  isPrevBalanced: boolean
  isLastPage: boolean
  isConsolidate: boolean
  periodTo: string
  onSelectRow: (pageIndex: number) => void
  onToggleRowSelection: (globalIndex: number) => void
  onTogglePageSelection: () => void
  onUpdateCell: (globalIndex: number, field: keyof GLRow, value: string) => void
  onSetHead1: (value: string) => void
  onSetHead2: (value: string) => void
  onSetHead3: (head2: string, head3: string) => void
  onSetHead4: (value: string) => void
}

// ── Head1 options ────────────────────────────────────────────
const HEAD1_OPTIONS = ['Assets', 'Liabilities', 'Equity', 'Income', 'Expenses', 'Tax', 'Non Current Liabilities', 'Other Comprehensive Income']

export const GLTable: React.FC<Props> = ({
  pageData, allData, selectedIndex, selectedRows, currentPage, rowsPerPage,
  editMode, grandTotal, prevTotal, isBalanced, isPrevBalanced, isLastPage,
  isConsolidate, periodTo,
  onSelectRow, onToggleRowSelection, onTogglePageSelection, onUpdateCell,
  onSetHead1, onSetHead2, onSetHead3, onSetHead4,
}) => {

  const getGlobalIndex = (pageIndex: number) => (currentPage - 1) * rowsPerPage + pageIndex

  // ── Head3 options based on selected row's head1 ──────────
  const getHead3OptionsForSelected = () => {
    // Determine effective row(s): prefer explicit selectedIndex; otherwise use checked rows
    const indices = selectedIndex !== null ? [selectedIndex] : (selectedRows && selectedRows.length ? selectedRows : [])
    if (!indices.length) return []

    // If multiple rows, ensure they all share the same head1
    const head1 = allData[indices[0]]?.head1
    if (!head1 || !headingHierarchy[head1]) return []
    for (let i = 1; i < indices.length; i++) {
      if (allData[indices[i]]?.head1 !== head1) return []
    }
    const options: { label: string; head2: string; head3: string }[] = []
    Object.keys(headingHierarchy[head1]).forEach(head2 => {
      Object.keys(headingHierarchy[head1][head2]).forEach(head3 => {
        options.push({ label: head3, head2, head3 })
      })
    })
    return options
  }

  // ── Head4 options ────────────────────────────────────────
  const getHead4OptionsForSelected = () => {
    const indices = selectedIndex !== null ? [selectedIndex] : (selectedRows && selectedRows.length ? selectedRows : [])
    if (!indices.length) return []

    const first = allData[indices[0]]
    if (!first?.head1 || !first?.head2 || !first?.head3) return []
    // Ensure all selected rows (if multiple) share same head1, head2, head3
    for (let i = 1; i < indices.length; i++) {
      const r = allData[indices[i]]
      if (r?.head1 !== first.head1 || r?.head2 !== first.head2 || r?.head3 !== first.head3) return []
    }
    return (headingHierarchy[first.head1]?.[first.head2]?.[first.head3] as string[]) || []
  }

  const handleOtherInput = (field: keyof GLRow) => {
    const value = prompt(`Enter ${field} value:`)
    if (!value) return

    // If multiple rows are checked, route to batch setters where available
    if (selectedRows && selectedRows.length) {
      if (field === 'head1') { onSetHead1(value); return }
      if (field === 'head2') { onSetHead2(value); return }
      if (field === 'head3') { onSetHead3('', value); return }
      if (field === 'head4') { onSetHead4(value); return }
      // Fallback: update field on all selected rows
      selectedRows.forEach(idx => onUpdateCell(idx, field, value))
      return
    }

    if (selectedIndex === null) return
    onUpdateCell(selectedIndex, field, value)
  }

  // ── Head2 options based on selected row's head1 ──────────
  const getSelectedFieldValue = (field: keyof GLRow): string => {
    const indices = selectedIndex !== null ? [selectedIndex] : (selectedRows && selectedRows.length ? selectedRows : [])
    if (!indices.length) return ''
    const firstValue = allData[indices[0]]?.[field] || ''
    for (let i = 1; i < indices.length; i++) {
      if ((allData[indices[i]]?.[field] || '') !== firstValue) return ''
    }
    return firstValue
  }

  const getHead2OptionsForSelected = (): string[] => {
    const indices = selectedIndex !== null ? [selectedIndex] : (selectedRows && selectedRows.length ? selectedRows : [])
    if (!indices.length) return []
    const head1 = allData[indices[0]]?.head1
    if (!head1) return []
    for (let i = 1; i < indices.length; i++) {
      if (allData[indices[i]]?.head1 !== head1) return []
    }
    return getHead2Options(head1)
  }

  // Get mismatch details for a row in consolidate mode
  const getMismatchInfo = (row: GLRow, globalIndex: number) => {
    if (!isConsolidate) return null
    const aggRow = allData[globalIndex] as AggregatedGLRow | undefined
    if (!aggRow?._isMismatch) return null

    const sourcePlants = aggRow._sourcePlants?.join(', ') || 'N/A'
    const mismatchDetails = aggRow._mismatchDetails || []

    return {
      isMismatch: true,
      sourcePlants,
      details: mismatchDetails
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-300 px-2 py-2 text-center whitespace-nowrap">
              <input
                type="checkbox"
                aria-label="Select all rows on page"
                onChange={onTogglePageSelection}
              />
            </th>
            <th className="border border-gray-300 px-2 py-2 text-left whitespace-nowrap">GL Code</th>
            <th className="border border-gray-300 px-2 py-2 text-left">GL Description</th>
            {/* Head1 dropdown in header */}
            <th className="border border-gray-300 px-2 py-2">
              <HeadDropdown
                label="Head-1"
                options={HEAD1_OPTIONS.map(v => ({ label: v, value: v }))}
                onSelect={(v) => v === '__other__' ? handleOtherInput('head1') : onSetHead1(v)}
              />
            </th>
            {/* Head2 — auto filled by head3 selection */}
            <th className="border border-gray-300 px-2 py-2">
              <HeadDropdown
                label="Head-2"
                options={getHead2OptionsForSelected().map(v => ({ label: v, value: v }))}
                onSelect={(v) => {
                  if (v === '__other__') {
                    handleOtherInput('head2')
                  } else {
                    onSetHead2(v)
                  }
                }}
              />
            </th>
            {/* Head3 dropdown */}
            <th className="border border-gray-300 px-2 py-2">
              <HeadDropdown
                label="Head-3"
                options={getHead3OptionsForSelected().map(o => ({ label: o.head3, value: o.head3, meta: o.head2 }))}
                onSelect={(head3, head2) => {
                  if (head3 === '__other__') { handleOtherInput('head3'); return }
                  onSetHead3(head2 || '', head3)
                }}
              />
            </th>
            {/* Head4 dropdown */}
            <th className="border border-gray-300 px-2 py-2">
              <HeadDropdown
                label="Head-4"
                options={getHead4OptionsForSelected().map(v => ({ label: v, value: v }))}
                onSelect={(v) => v === '__other__' ? handleOtherInput('head4') : onSetHead4(v)}
              />
            </th>
            <th className="border border-gray-300 px-2 py-2 whitespace-nowrap">Head-5</th>
            <th className="border border-gray-300 px-2 py-2 text-right whitespace-nowrap">
              {getFinancialYear(periodTo).current}<br/>Amount(₹)
            </th>
            <th className="border border-gray-300 px-2 py-2 text-right whitespace-nowrap">
              {getFinancialYear(periodTo).previous}<br/>Amount (₹)
            </th>
            {isConsolidate && (
              <th className="border border-gray-300 px-2 py-2 text-center whitespace-nowrap">
                Plants / Status
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {pageData.length === 0 && (
            <tr>
              <td colSpan={9} className="border border-gray-300 px-4 py-8 text-center text-red-500 font-semibold">
                Trial Balance No Data Found
              </td>
            </tr>
          )}

          {pageData.map((row, pageIndex) => {
            const globalIndex = getGlobalIndex(pageIndex)
            const isSelected = selectedIndex === globalIndex
            const isEditing = editMode && isSelected
            const mismatchInfo = getMismatchInfo(row, globalIndex)
            const aggRow = allData[globalIndex] as AggregatedGLRow | undefined
            const isMismatchRow = aggRow?._isMismatch || false

            return (
              <tr
                key={globalIndex}
                onClick={() => onSelectRow(pageIndex, true)}
                className={`transition-colors cursor-pointer ${
                  selectedRows.includes(globalIndex) ? 'bg-sky-50 border-l-4 border-l-sky-500' :
                  isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' :
                  isMismatchRow ? 'bg-orange-50 hover:bg-orange-100 border-l-4 border-l-orange-400' :
                  'hover:bg-gray-50'
                }`}
              >
                <td className="border border-gray-200 px-2 py-1.5 text-center">
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(globalIndex)}
                    onChange={e => { e.stopPropagation(); onToggleRowSelection(globalIndex) }}
                    onClick={e => e.stopPropagation()}
                  />
                </td>
                {(['glCode', 'glDescription', 'head1', 'head2', 'head3', 'head4', 'head5', 'amount', 'amount1'] as (keyof GLRow)[]).map((field) => {
                  // Previous year amount (amount1) should never be editable - it's read-only
                  const isEditable = isEditing && ['glCode', 'glDescription', 'amount'].includes(field);
                  
                  return (
                    <td key={field} className={`border border-gray-200 px-2 py-1.5 ${field === 'amount' || field === 'amount1' ? 'text-right font-mono' : ''} ${field === 'glDescription' ? 'max-w-xs truncate' : 'whitespace-nowrap'}`}>
                      {isEditable ? (
                        <input
                          value={row[field]}
                          onChange={e => onUpdateCell(globalIndex, field, e.target.value)}
                          className="w-full px-1 py-0.5 border border-blue-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                        />
                      ) : (
                        <span className={`${isMismatchRow && (field === 'amount' || field === 'amount1') ? 'font-semibold text-orange-700' : ''} ${field === 'amount1' ? 'text-gray-600 bg-gray-50' : ''}`}>
                          {row[field]}
                        </span>
                      )}
                    </td>
                  );
                })}
                {isConsolidate && (
                  <td className="border border-gray-200 px-2 py-1.5 text-center whitespace-nowrap">
                    {mismatchInfo ? (
                      <div className="relative group inline-block">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 cursor-help">
                          ⚠️ {mismatchInfo.sourcePlants}
                        </span>
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                          <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-pre-line shadow-lg" style={{ minWidth: '200px' }}>
                            <div className="font-semibold mb-1">Plant-wise Breakdown:</div>
                            {mismatchInfo.details.map((d, i) => (
                              <div key={i}>{d.plant}: ₹{parseFloat(d.amount || '0').toFixed(2)}</div>
                            ))}
                            <div className="mt-1 pt-1 border-t border-gray-600">
                              Total: ₹{parseFloat(row.amount || '0').toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : aggRow?._sourcePlants ? (
                      <div className="relative group inline-block">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 cursor-help">
                          ✓ {aggRow._sourcePlants.length} Plants
                        </span>
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                          <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-pre-line shadow-lg" style={{ minWidth: '200px' }}>
                            <div className="font-semibold mb-1">All Plants Matched:</div>
                            {aggRow._sourcePlants.map((p, i) => (
                              <div key={i}>{p}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </td>
                )}
              </tr>
            )
          })}

          {/* Total row on last page */}
          {isLastPage && allData.length > 0 && (
            <>
              <tr className="bg-yellow-50 font-semibold">
                <td className="border border-gray-300 px-2 py-1.5" />
                <td className="border border-gray-300 px-2 py-1.5">TOTAL</td>
                <td className="border border-gray-300 px-2 py-1.5" />
                <td colSpan={isConsolidate ? 6 : 5} className="border border-gray-300 px-2 py-1.5" />
                <td className="border border-gray-300 px-2 py-1.5 text-right font-mono">{grandTotal.toFixed(2)}</td>
                <td className="border border-gray-300 px-2 py-1.5 text-right font-mono">{prevTotal.toFixed(2)}</td>
                {isConsolidate && <td className="border border-gray-300 px-2 py-1.5" />}
              </tr>
              <tr>
                <td colSpan={isConsolidate ? 9 : 8} className="border border-gray-300 px-2 py-1.5 text-right font-semibold">
                  <span className={isBalanced ? 'text-green-600' : 'text-red-600'}>
                    {isBalanced ? 'Trial Balance Match' : 'Trial Balance Not Match'}
                  </span>
                </td>
                <td className="border border-gray-300 px-2 py-1.5 text-right">
                  <span className={`inline-block w-4 h-4 rounded-full ${isBalanced ? 'bg-green-500' : 'bg-red-500'}`} />
                </td>
                <td className="border border-gray-300 px-2 py-1.5 text-right">
                  <span className={`inline-block w-4 h-4 rounded-full ${isPrevBalanced ? 'bg-green-500' : 'bg-red-500'}`} />
                </td>
                {isConsolidate && <td className="border border-gray-300 px-2 py-1.5" />}
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  )
}