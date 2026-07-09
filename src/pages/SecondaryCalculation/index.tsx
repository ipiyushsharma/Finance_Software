// Path: src/pages/SecondaryCalculation/index.tsx
// ============================================================

import React from 'react'
import { useSecondaryCalculation } from '../../hooks/useSecondaryCalculation'
import { SelectedParentCard } from './sections/SelectedParentCard'
import { SecondaryCalculationTable } from './sections/SecondaryCalculationTable'

const SecondaryCalculation: React.FC = () => {
  const {
    parent,
    pageData,
    allRows,
    currentPage,
    setCurrentPage,
    totalPages,
    loading,
    saving,
    error,
    successMsg,
    selectedCode,
    setSelectedCode,
    totalVariable,
    totalPercent,
    ROWS_PER_PAGE,
    updateVariable,
    handleSave,
    handleExport,
    handleImport,
    handleDelete,
  } = useSecondaryCalculation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <span className="ml-3 text-gray-500">Loading…</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Secondary Calculation</h1>

        <SelectedParentCard parent={parent} />

        {/* Error / Success */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
            {successMsg}
          </div>
        )}

        <SecondaryCalculationTable
          parent={parent}
          allRows={allRows}
          pageData={pageData}
          rowsPerPage={ROWS_PER_PAGE}
          currentPage={currentPage}
          totalPages={totalPages}
          selectedCode={selectedCode}
          totalVariable={totalVariable}
          totalPercent={totalPercent}
          saving={saving}
          onPageChange={setCurrentPage}
          onRowSelect={setSelectedCode}
          onUpdateVariable={updateVariable}
          onSave={handleSave}
          onExport={handleExport}
          onImport={handleImport}
          onDelete={handleDelete}
        />
      </div>
    </div>
  )
}

export default SecondaryCalculation
