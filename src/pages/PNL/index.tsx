// Path: src/pages/PNL/index.tsx
// ============================================================

import React, { useEffect, useCallback } from 'react'
import { usePNL } from '../../hooks/usePNL'
import { PNLFormHeader } from './sections/PNLFormHeader'
import { PNLTable } from './sections/PNLTable'
import { FilterGate } from '../../components/FilterGate'

const PNL: React.FC = () => {
  const {
    form, updateForm,
    currValues, prevValues,
    updateCurr, updatePrev,
    loading,
  } = usePNL()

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
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6"></h1>

          {/* Empty State - no filters */}
          {!form.plant && !loading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-gray-500 text-sm">Select filters above to load P&L data</div>
            </div>
          )}

          {/* Empty State - filters selected but no data */}
          {form.plant && !loading && Object.keys(currValues).length === 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-gray-500 text-sm">No data found for selected filters</div>
            </div>
          )}

          {/* Form Header */}
          <PNLFormHeader form={form} onChange={updateForm} cin={cin} />

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-gray-500">Loading P&L data...</div>
            </div>
          )}

          {/* PNL Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <PNLTable
              currValues={currValues}
              prevValues={prevValues}
              onUpdateCurr={updateCurr}
              onUpdatePrev={updatePrev}
              periodTo={form.periodTo}
            />

            {/* Remarks */}
            <div className="mt-6">
              <label className="text-sm font-medium text-gray-600 block mb-1">Remarks:</label>
              <textarea
                value={form.remarks}
                onChange={e => updateForm('remarks', e.target.value)}
                className="w-full h-20 px-3 py-2 text-sm border border-gray-300 rounded-md
                  resize-vertical focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Remarks..."
              />
            </div>

            {/* Read-only - No edit/save needed */}
            <div className="flex justify-between items-center gap-2 mt-4 text-sm text-gray-500">
              <span>Auto-computed from GL Ledger data (read-only)</span>
              <a
                href={`/notes-to-accounts?location=${encodeURIComponent(form.plant)}&periodFrom=${encodeURIComponent(form.periodFrom)}&periodTo=${encodeURIComponent(form.periodTo)}&financial=${encodeURIComponent(form.consolidate)}`}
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

export default PNL
