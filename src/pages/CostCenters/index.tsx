// Path: src/pages/CostCenters/index.tsx
// ============================================================

import React from 'react'
import { useCostCenters } from '../../hooks/useCostCenters'
import { OptionSelector } from './sections/OptionSelector'
import { CreateForm } from './sections/CreateForm'
import { CostCenterTable } from './sections/CostCenterTable'
import { DuplicateModal } from './sections/DuplicateModal'
import { FilterGate } from '../../components/FilterGate'

const CostCenters: React.FC = () => {
  const {
    viewMode, selectedOption, setSelectedOption,
    costCenters, selectedId, setSelectedId,
    pageData, currentPage, setCurrentPage, totalPages, ROWS_PER_PAGE,
    newCode, setNewCode, newName, setNewName, newHead, setNewHead,
    dashboardInfo, loading, error, successMsg, duplicateModal, setDuplicateModal,
    proceed, addCostCenter, updateCell,
    startEdit, saveRow, deleteSelected, clearAll, saveAll,
    importCSV, exportCSV,
  } = useCostCenters()

  const showTable = viewMode === 'create' || viewMode === 'import'

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-5xl mx-auto mt-2">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Cost Management</h1>

        {/* Step 1: Choose option */}
        {viewMode === 'option' && (
          <OptionSelector
            selected={selectedOption}
            onSelect={setSelectedOption}
            onProceed={proceed}
          />
        )}

        {/* Step 2: Create form (manual mode) */}
        {viewMode === 'create' && (
          <CreateForm
            code={newCode} setCode={setNewCode}
            name={newName} setName={setNewName}
            head={newHead} setHead={setNewHead}
            onAdd={addCostCenter}
            dashboardInfo={dashboardInfo}
          />
        )}

        {/* Step 3: Table (both create + import mode) */}
        {showTable && (
          <CostCenterTable
            pageData={pageData}
            selectedId={selectedId}
            showImport={viewMode === 'import'}
            loading={loading}
            successMsg={successMsg}
            error={error}
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={costCenters.length}
            rowsPerPage={ROWS_PER_PAGE}
            onSelectRow={setSelectedId}
            onUpdateCell={updateCell}
            onSaveRow={saveRow}
            onEdit={startEdit}
            onDelete={deleteSelected}
            onSaveAll={saveAll}
            onClearAll={clearAll}
            onImport={importCSV}
            onExport={exportCSV}
            onPageChange={setCurrentPage}
          />
        )}

        {/* Duplicate Modal */}
        {duplicateModal.length > 0 && (
          <DuplicateModal duplicates={duplicateModal} onClose={() => setDuplicateModal([])} />
        )}
      </div>
      </FilterGate>
    </div>
  )
}

export default CostCenters
