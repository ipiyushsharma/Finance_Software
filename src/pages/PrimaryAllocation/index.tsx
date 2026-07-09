// Path: src/pages/PrimaryAllocation/index.tsx
// ============================================================

import React, { useCallback } from 'react'
import { usePrimaryAllocation } from '../../hooks/usePrimaryAllocation'
import { OptionSelector } from './sections/OptionSelector'
import { FilterGate } from '../../components/FilterGate'
import { GLCostingTable } from './sections/GLCostingTable'
import { AllocateBaseTable } from './sections/AllocateBaseTable'

const PrimaryAllocation: React.FC = () => {
  const {
    option, setOption, viewMode, handleProceed,

    allGlRows, glPageData, glPage, setGlPage, glTotalPages,
    selectedId, setSelectedId,
    loading, error, successMsg,
    updateGLRow, addGLRow, deleteSelected, clearAll,
    saveAll, importCSV, exportCSV,

    allLedgerRows, ledgerPageData, ledgerPage, setLedgerPage, ledgerTotalPages,
    ledgerLoading,
    handleBaseSelect, handleEditGL,
    plantFilter, setPlantFilter,

    ROWS_PER_PAGE,
  } = usePrimaryAllocation()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-6xl mx-auto mt-2">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Create Primary Allocation
        </h1>

        {/* Step 1 — Option Selector */}
        {viewMode === 'option' && (
          <OptionSelector selected={option} onSelect={setOption} onProceed={handleProceed} />
        )}

        {/* Step 2a — Create (manual entry) */}
        {viewMode === 'create' && (
          <GLCostingTable
            allRows={allGlRows}
            pageData={glPageData}
            currentPage={glPage}
            totalPages={glTotalPages}
            rowsPerPage={ROWS_PER_PAGE}
            onPageChange={setGlPage}
            selectedId={selectedId}
            showImport={false}
            loading={loading}
            error={error}
            successMsg={successMsg}
            onSelectRow={setSelectedId}
            onUpdateRow={updateGLRow}
            onAddRow={addGLRow}
            onDelete={deleteSelected}
            onClearAll={clearAll}
            onSave={saveAll}
            onImport={importCSV}
            onExport={exportCSV}
          />
        )}

        {/* Step 2b — Import (CSV upload) */}
        {viewMode === 'import' && (
          <GLCostingTable
            allRows={allGlRows}
            pageData={glPageData}
            currentPage={glPage}
            totalPages={glTotalPages}
            rowsPerPage={ROWS_PER_PAGE}
            onPageChange={setGlPage}
            selectedId={selectedId}
            showImport={true}
            loading={loading}
            error={error}
            successMsg={successMsg}
            onSelectRow={setSelectedId}
            onUpdateRow={updateGLRow}
            onAddRow={addGLRow}
            onDelete={deleteSelected}
            onClearAll={clearAll}
            onSave={saveAll}
            onImport={importCSV}
            onExport={exportCSV}
          />
        )}

        {/* Step 2c — Allocate Base / Consolidate */}
        {(viewMode === 'allocate' || viewMode === 'consolidate') && (
          <AllocateBaseTable
            allRows={allLedgerRows}
            pageData={ledgerPageData}
            currentPage={ledgerPage}
            totalPages={ledgerTotalPages}
            rowsPerPage={ROWS_PER_PAGE}
            onPageChange={setLedgerPage}
            onBaseSelect={handleBaseSelect}
            onEdit={handleEditGL}
            loading={ledgerLoading}
            plantFilter={plantFilter}
            setPlantFilter={setPlantFilter}
          />
        )}
      </div>
      </FilterGate>
    </div>
  )
}

export default PrimaryAllocation
