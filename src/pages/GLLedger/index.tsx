// Path: src/pages/GLLedger/index.tsx
// ============================================================

import React, { useState, useMemo } from 'react'
import { useGLLedger } from '../../hooks/useGLLedger'
import { FilterGate } from '../../components/FilterGate'
import { InfoHeader } from './sections/InfoHeader'
import { Toolbar } from './sections/Toolbar'
import { GLTable } from './sections/GLTable'
import { Pagination } from './sections/Pagination'

const GLLedger: React.FC = () => {
  const {
    allData, pageData, currentPage, totalPages,
    selectedIndex, selectedRows, editMode, infoMsg, dashboardInfo,
    grandTotal, prevTotal, isBalanced, isPrevBalanced,
    ROWS_PER_PAGE, loading,
    setCurrentPage, selectRow,
    toggleRowSelection, togglePageSelection,
    setHead1, setHead2Value, setHead3Value, setHead4Value,
    startEdit, saveTable, deleteSelected, deleteAll,
    applyBatchChanges, isBatchPending,
    updateCell, importCSV, handleExport,
    updateFilters,
  } = useGLLedger()

  // ── Head-5 filter state ─────────────────────────────────
  const [head5Filter, setHead5Filter] = useState<'Balance Sheet' | 'Profit & Loss' | ''>('')

  // Filtered data derived from allData based on head5Filter
  const filteredData = useMemo(() => {
    if (!head5Filter) return allData
    return allData.filter(row => row.head5 === head5Filter)
  }, [allData, head5Filter])

  // Pagination on filteredData
  const filteredTotalPages = Math.max(1, Math.ceil(filteredData.length / ROWS_PER_PAGE))
  const filteredPageData = filteredData.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)
  const filteredGrandTotal = filteredData.reduce((sum, r) => sum + parseFloat(r.amount || '0'), 0)
  const filteredPrevTotal = filteredData.reduce((sum, r) => sum + parseFloat(r.amount1 || '0'), 0)
  const filteredIsBalanced = Math.abs(filteredGrandTotal) < 0.5
  const filteredIsPrevBalanced = Math.abs(filteredPrevTotal) < 1

  const isLastPage = filteredTotalPages > 0 && currentPage === filteredTotalPages

  // Handle Profit & Loss button click
  const handleProfitLossClick = () => {
    if (!dashboardInfo.location || !dashboardInfo.periodFrom || !dashboardInfo.periodTo || !dashboardInfo.financial) {
      alert('Please select all filters (Location, Period From, Period To, Financial Reporting) before opening Profit & Loss')
      return
    }
    
    // Build URL with current filter parameters - use Output PNL path
    const url = `/output-pnl?location=${encodeURIComponent(dashboardInfo.location)}&periodFrom=${encodeURIComponent(dashboardInfo.periodFrom)}&periodTo=${encodeURIComponent(dashboardInfo.periodTo)}&financial=${encodeURIComponent(dashboardInfo.financial)}`
    
    // Open in new tab
    window.open(url, '_blank')
  }

  // Handle Balance Sheet button click
  const handleBalanceSheetClick = () => {
    if (!dashboardInfo.location || !dashboardInfo.periodFrom || !dashboardInfo.periodTo || !dashboardInfo.financial) {
      alert('Please select all filters (Location, Period From, Period To, Financial Reporting) before opening Balance Sheet')
      return
    }
    
    // Build URL with current filter parameters
    const url = `/balance-sheet?location=${encodeURIComponent(dashboardInfo.location)}&periodFrom=${encodeURIComponent(dashboardInfo.periodFrom)}&periodTo=${encodeURIComponent(dashboardInfo.periodTo)}&financial=${encodeURIComponent(dashboardInfo.financial)}`
    
    // Open in new tab
    window.open(url, '_blank')
  }

return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={updateFilters} showConsolidate={true}>
        <div className="max-w-full mx-auto mt-2">
          <div className="bg-white rounded-lg shadow-md border border-gray-200">

           {/* Card Header */}
          <div className="bg-blue-600 text-white text-center py-3 rounded-t-lg font-semibold">
            📋 Mapping of GL Accounting Master
          </div>

          {/* Report Type Buttons */}
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <div className="flex justify-center space-x-4">
              <button 
                onClick={handleProfitLossClick}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                📊 Profit & Loss
              </button>
              <button 
                onClick={handleBalanceSheetClick}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                🏦 Balance Sheet
              </button>
            </div>
          </div>

          <div className="p-4">
            {/* Dashboard Info */}
            <InfoHeader info={dashboardInfo} />

            {/* Info Alert */}
            <div className={`mb-4 px-4 py-2 rounded text-sm font-medium text-center
              ${infoMsg.type === 'success' ? 'bg-green-100 text-green-800' :
                infoMsg.type === 'danger' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'}`}>
              {infoMsg.text}
            </div>

            {/* Toolbar */}
            <Toolbar
              onImport={importCSV}
              onExport={handleExport}
              onEdit={startEdit}
              onDelete={deleteSelected}
              onSave={saveTable}
              onApply={applyBatchChanges}
              applyDisabled={!selectedRows.length || !isBatchPending}
              onDeleteAll={deleteAll}
              head5Filter={head5Filter}
              onHead5Filter={(val) => { setHead5Filter(val); setCurrentPage(1) }}
            />

            {/* Loading State */}
            {loading && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
                <div className="text-blue-600">Loading data...</div>
              </div>
            )}

            {/* Table - no data */}
            {!loading && allData.length === 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
                <div className="text-gray-500 text-sm">
                  No data found for selected filters
                </div>
              </div>
            )}

            {/* Table - with data */}
            {!loading && allData.length > 0 && (
              <>
                {/* Active filter badge */}
                {head5Filter && (
                  <div className="mb-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                      🔽 Filtered: {head5Filter}
                      <span className="text-purple-500">({filteredData.length} rows)</span>
                    </span>
                    <button
                      onClick={() => { setHead5Filter(''); setCurrentPage(1) }}
                      className="text-xs text-red-500 hover:text-red-700 underline"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <GLTable
                  pageData={filteredPageData}
                  allData={filteredData}
                  selectedIndex={selectedIndex}
                  selectedRows={selectedRows}
                  currentPage={currentPage}
                  rowsPerPage={ROWS_PER_PAGE}
                  editMode={editMode}
                  grandTotal={filteredGrandTotal}
                  prevTotal={filteredPrevTotal}
                  isBalanced={filteredIsBalanced}
                  isPrevBalanced={filteredIsPrevBalanced}
                  isLastPage={isLastPage}
                  isConsolidate={dashboardInfo.location === 'Consolidate'}
                  periodTo={dashboardInfo.periodTo}
                  onSelectRow={selectRow}
                  onToggleRowSelection={toggleRowSelection}
                  onTogglePageSelection={togglePageSelection}
                  onUpdateCell={updateCell}
                  onSetHead1={setHead1}
                  onSetHead2={setHead2Value}
                  onSetHead3={setHead3Value}
                  onSetHead4={setHead4Value}
                />

                {/* Pagination */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={filteredTotalPages}
                  totalRows={filteredData.length}
                  rowsPerPage={ROWS_PER_PAGE}
                  onChange={setCurrentPage}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </FilterGate>
  </div>
)
}

export default GLLedger
