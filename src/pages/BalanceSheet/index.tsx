// Path: src/pages/BalanceSheet/index.tsx
// ============================================================

import React, { useEffect, useCallback } from 'react'
import { useBalanceSheet } from '../../hooks/useBalanceSheet'
import { BSFormHeader } from './sections/BSFormHeader'
import { BSTable } from './sections/BSTable'
import { FilterGate } from '../../components/FilterGate'

const BalanceSheet: React.FC = () => {
  const {
    form, updateForm,
    currentBS, previousBS,
    loading, error,
    prevDate, currDate,
  } = useBalanceSheet()

  const cin = (() => { try { return localStorage.getItem('cin') || '' } catch { return '' } })()

  // Check URL parameters for filters (from GL Ledger)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const location = urlParams.get('location')
    const periodFrom = urlParams.get('periodFrom')
    const periodTo = urlParams.get('periodTo')
    const financial = urlParams.get('financial')
    
    // If URL has parameters, use them (GL Ledger path)
    if (location && periodFrom && periodTo && financial) {
      updateForm('plant', location)
      updateForm('periodFrom', periodFrom)
      updateForm('periodTo', periodTo)
      updateForm('consolidate', financial)
    }
    // If no URL parameters, keep form blank (Dashboard path)
  }, [updateForm])

  const handleFilterChange = useCallback((filters: { location: string; periodFrom: string; periodTo: string; financialReporting: string }) => {
    updateForm('plant', filters.location)
    updateForm('periodFrom', filters.periodFrom)
    updateForm('periodTo', filters.periodTo)
    updateForm('consolidate', filters.financialReporting)
  }, [updateForm])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate onFilterChange={handleFilterChange} showConsolidate={true}>
        <div className="max-w-5xl mx-auto mt-2">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6"> </h1>

          {/* Form Header Section */}
          <BSFormHeader form={form} onChange={updateForm} cin={cin} />

          {/* Empty State - no filters */}
          {!form.plant && !loading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-gray-500 text-sm">Select filters above to load Balance Sheet data</div>
            </div>
          )}

          {/* Empty State - filters selected but no data */}
          {form.plant && !loading && Object.keys(currentBS).length === 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-gray-500 text-sm">No data found for selected filters</div>
            </div>
          )}

          {/* Balance Sheet Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {loading && (
              <div className="text-center py-10 text-gray-500">Loading Balance Sheet data...</div>
            )}
            {error && (
              <div className="text-center py-4 text-red-500">{error}</div>
            )}
            {/* Always show the table, regardless of data availability */}
            <BSTable
              currentBS={currentBS}
              previousBS={previousBS}
              prevDate={prevDate}
              currDate={currDate}
              periodTo={form.periodTo}
            />
               <div className="flex justify-between items-center gap-2 mt-4 text-sm text-gray-500">
              <span>Auto-computed from GL Ledger data (read-only)</span>
              <a
                href={`/balance-sheet-notes?location=${encodeURIComponent(form.plant)}&periodFrom=${encodeURIComponent(form.periodFrom)}&periodTo=${encodeURIComponent(form.periodTo)}&financial=${encodeURIComponent(form.consolidate)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
              >
                📝 Notes to Accounts
              </a>
            </div>
          </div>
        </div>
      </FilterGate>
    </div>
  )
}

export default BalanceSheet
