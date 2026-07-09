import React from 'react'
import { FilterGate } from '../../components/FilterGate'
import { useSecondaryAllocationView } from '../../hooks/useSecondaryAllocationView'
import { SecondaryAllocationViewTable } from './sections/SecondaryAllocationViewTable'
import { HEAD_ORDER, getHeadColor } from '../../hooks/usePrimaryAllocationView'


const SecondaryAllocationView: React.FC = () => {
  const {
    loading,
    error,
    parentRows,
    allChildCCs,
    costCenterByHead,
    sortedHeads,
    finalDistributions,
    runningSnapsPerRow,
    finalRunningTotals,
    formatCurrency,
    saving,
    saveMessage,
    handleSaveDistribution,
    selectedRowIndex, setSelectedRowIndex,
    updateCostGroup,
  } = useSecondaryAllocationView()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <span className="ml-3 text-gray-500">Loading...</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-[95%] mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Secondary Allocation View
          </h1>

          <div className="mb-4 flex justify-between items-center">
            <p className="text-gray-600 text-sm">
              Reciprocal logic mapping and final calculation.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  alert('CSV export from view to be implemented if required.')
                }}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
              >
                Export CSV
              </button>
              <button
                onClick={handleSaveDistribution}
                disabled={saving || parentRows.length === 0}
                className="rounded-lg border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {saving ? 'Saving...' : 'Save Data'}
              </button>
            </div>
          </div>

          {saveMessage && (
            <div className="mb-3 rounded-lg bg-blue-50 border border-blue-200 px-4 py-2 text-sm text-blue-700">
              {saveMessage}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {!error && parentRows.length === 0 && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 px-4 py-8 text-center text-yellow-700">
              No secondary allocation calculation data found. Please calculate secondary allocations first.
            </div>
          )}

          {/* Color Legend */}
          {!error && parentRows.length > 0 && (
            <div className="flex flex-wrap gap-6 mb-4 bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm mt-4">
              {sortedHeads.map(head => (
                <div key={head} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-md shadow-inner" style={{ backgroundColor: getHeadColor(head) || '#ccc' }} />
                  <span className="text-xs font-semibold text-gray-700">{head}</span>
                </div>
              ))}
            </div>
          )}

          {parentRows.length > 0 && (
            <SecondaryAllocationViewTable
              parentRows={parentRows}
              allChildCCs={allChildCCs}
              costCenterByHead={costCenterByHead}
              sortedHeads={sortedHeads}
              finalDistributions={finalDistributions}
              runningSnapsPerRow={runningSnapsPerRow}
              finalRunningTotals={finalRunningTotals}
              formatCurrency={formatCurrency}
              selectedRowIndex={selectedRowIndex}
              onSelectRow={setSelectedRowIndex}
              onCostGroupChange={updateCostGroup}
            />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default SecondaryAllocationView
