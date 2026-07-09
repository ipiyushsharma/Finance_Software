// Path: src/pages/SecondaryAllocation/index.tsx
// ============================================================

import React from 'react'
import { useSecondaryAllocation } from '../../hooks/useSecondaryAllocation'
import { FilterGate } from '../../components/FilterGate'
import { SecondaryAllocationTable } from './sections/SecondaryAllocationTable'

const SecondaryAllocation: React.FC = () => {
  const {
    allRows,
    pageData,
    currentPage,
    setCurrentPage,
    totalPages,
    loading,
    error,
    ROWS_PER_PAGE,
    handleBaseSelect,
    handleEdit: onEdit,
    handleDelete: onDelete,
    handleExport,
  } = useSecondaryAllocation()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-6xl mx-auto mt-2">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Create Secondary Allocation
        </h1>

        <div className="mb-6 flex items-center justify-between">
          <div></div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            Export CSV
          </button>
        </div>

        <SecondaryAllocationTable
          allRows={allRows}
          pageData={pageData}
          loading={loading}
          error={error}
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={ROWS_PER_PAGE}
          onPageChange={setCurrentPage}
          onBaseSelect={handleBaseSelect}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
      </FilterGate>
    </div>
  )
}

export default SecondaryAllocation
