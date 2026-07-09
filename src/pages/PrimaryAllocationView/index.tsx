// Path: src/pages/PrimaryAllocationView/index.tsx
// ============================================================

import React, { useRef, useCallback } from 'react'
import { usePrimaryAllocationView } from '../../hooks/usePrimaryAllocationView'
import { FixedTable } from './sections/FixedTable'
import { ScrollableTable } from './sections/ScrollableTable'
import { FilterGate } from '../../components/FilterGate'

const PrimaryAllocationView: React.FC = () => {
  const {
    fixedRows, headers, headGroups,
    dataSource, loading, error, glCount, paCount,
    saving, saveProgress, successMsg,
    updateAdjustment, updateCostGroup,
    handleSave, handleExport, loadData,
    grandTotals,
    selectedRowIndex, setSelectedRowIndex,
    costGroupFilter, setCostGroupFilter,
    uniqueCostGroups,
    filteredFixedRows,
    filteredScrollRows,
    HEAD_COLORS,
    HEAD_ORDER,
    getHeadColor,
  } = usePrimaryAllocationView()

  // ── Sync scroll refs ──────────────────────────────────────
  const fixedRef   = useRef<HTMLDivElement>(null)
  const scrollRef  = useRef<HTMLDivElement>(null)
  const syncingRef = useRef(false)

  const onFixedScroll = useCallback(() => {
    if (syncingRef.current || !fixedRef.current || !scrollRef.current) return
    syncingRef.current = true
    scrollRef.current.scrollTop = fixedRef.current.scrollTop
    requestAnimationFrame(() => { syncingRef.current = false })
  }, [])

  const onScrollScroll = useCallback(() => {
    if (syncingRef.current || !fixedRef.current || !scrollRef.current) return
    syncingRef.current = true
    fixedRef.current.scrollTop = scrollRef.current.scrollTop
    requestAnimationFrame(() => { syncingRef.current = false })
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={loadData}>
        <div className="max-w-full mx-auto">

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Primary Allocation</h1>
            <div className="flex items-center gap-3">
              {dataSource && (
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium
                    ${ (glCount > 0 && paCount > 0) ? 'bg-indigo-100 text-indigo-700' : (dataSource === 'gl_costing' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700')}`}>
                    {(glCount > 0 && paCount > 0) ? '🔀 Merged (GL + Primary)' : (dataSource === 'gl_costing' ? '📊 GL Costing' : '📋 Primary Allocation Data')}
                  </span>
                  <div className="text-xs text-gray-500">
                    <span className="mr-2">GL: {glCount}</span>
                    <span>PA: {paCount}</span>
                  </div>
                </div>
              )}
              <button onClick={loadData} disabled={loading}
                className="px-3 py-1.5 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
                🔄 Refresh
              </button>
              <button onClick={handleExport} disabled={loading || fixedRows.length === 0}
                className="px-4 py-1.5 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50">
                ⬇ Export CSV
              </button>
              <button onClick={handleSave} disabled={saving || loading || fixedRows.length === 0}
                className="px-4 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 font-medium">
                {saving ? `⏳ Saving ${saveProgress}%` : '💾 Save Data'}
              </button>
            </div>
          </div>

          {/* Messages */}
          {successMsg && (
            <div className="mb-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
              {successMsg}
            </div>
          )}
          {error && (
            <div className="mb-3 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Save progress bar */}
          {saving && saveProgress > 0 && (
            <div className="mb-3 bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: `${saveProgress}%` }} />
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-gray-400 text-sm">Loading allocation data...</div>
            </div>
          )}

          {/* Color Legend */}
          {!loading && fixedRows.length > 0 && (
            <div className="flex flex-wrap gap-6 mb-4 bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm">
              {headGroups.map(hg => hg.head).map(head => (
                <div key={head} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-md shadow-inner" style={{ backgroundColor: getHeadColor(head) || '#ccc' }} />
                  <span className="text-xs font-semibold text-gray-700">{head}</span>
                </div>
              ))}
            </div>
          )}

          {/* Table */}
          {!loading && fixedRows.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex gap-0 overflow-hidden rounded-lg border border-gray-200">

                {/* Fixed left table */}
                <FixedTable
                  rows={filteredFixedRows}
                  grandAmount={grandTotals.amount}
                  tableRef={fixedRef}
                  onScroll={onFixedScroll}
                />

                {/* Scrollable right table */}
                <ScrollableTable
                  rows={filteredScrollRows}
                  headers={headers}
                  headGroups={headGroups}
                  grandTotals={grandTotals}
                  tableRef={scrollRef}
                  onScroll={onScrollScroll}
                  onAdjustmentChange={updateAdjustment}
                  onCostGroupChange={updateCostGroup}
                  selectedRowIndex={selectedRowIndex}
                  onSelectRow={setSelectedRowIndex}
                  costGroupFilter={costGroupFilter}
                  onCostGroupFilterChange={setCostGroupFilter}
                  uniqueCostGroups={uniqueCostGroups}
                  headColors={HEAD_COLORS}
                  getHeadColor={getHeadColor}
                />
              </div>

              <p className="text-xs text-gray-400 mt-2">
                {fixedRows.length} GL rows × {headers.length} cost centers = {fixedRows.length * headers.length} allocation records
              </p>
            </div>
          )}

          {/* Empty state */}
          {!loading && fixedRows.length === 0 && !error && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
              <p className="text-gray-400 text-sm mb-2">No allocation data found.</p>
              <p className="text-gray-400 text-xs">Please complete GL Costing or Primary Allocation first.</p>
            </div>
          )}

        </div>
      </FilterGate>
    </div>
  )
}

export default PrimaryAllocationView
