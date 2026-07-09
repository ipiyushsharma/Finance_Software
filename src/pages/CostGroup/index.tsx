// Path: src/pages/CostGroup/index.tsx

import React from 'react'
import { useCostGroup } from '../../hooks/useCostGroup'
import { CostGroupTable } from './sections/CostGroupTable'
import { FilterGate } from '../../components/FilterGate'

const CG_OPTIONS = [
  { value: 'create', icon: '➕', title: 'Create', desc: 'Add entries manually' },
  { value: 'import', icon: '📁', title: 'Import', desc: 'Upload via CSV file' },
]

const CostGroup: React.FC = () => {
  const {
    option, setOption, viewMode, handleProceed,
    allRows, pageData, page, setPage, totalPages,
    selectedId, setSelectedId,
    loading, error, successMsg,
    updateRow, addRow, deleteSelected, clearAll,
    saveAll, importCSV, exportCSV,
    extraAmountCols, addAmountCol,
    ROWS_PER_PAGE,
  } = useCostGroup()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={false}>
        <div className="max-w-6xl mx-auto mt-2">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Create Cost Group
          </h1>

          {/* Option selector */}
          {viewMode === 'option' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
              <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-6">
                Choose Option
              </h2>
              <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                {CG_OPTIONS.map(opt => (
                  <label key={opt.value} className="cursor-pointer">
                    <input type="radio" name="cgOption" value={opt.value} className="hidden"
                      checked={option === opt.value}
                      onChange={() => setOption(opt.value as 'create' | 'import')} />
                    <div className={`border-2 rounded-xl p-6 text-center transition-all duration-200
                      ${option === opt.value
                        ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                        : 'border-gray-200 hover:border-blue-300 hover:shadow-md hover:-translate-y-1'}`}>
                      <div className="text-3xl mb-2">{opt.icon}</div>
                      <h3 className="text-sm font-semibold text-gray-800">{opt.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex justify-center mt-6">
                <button onClick={handleProceed}
                  className="px-10 py-2.5 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600">
                  Proceed
                </button>
              </div>
            </div>
          )}

          {/* Table — Create or Import */}
          {(viewMode === 'create' || viewMode === 'import') && (
            <CostGroupTable
              allRows={allRows}
              pageData={pageData}
              currentPage={page}
              totalPages={totalPages}
              rowsPerPage={ROWS_PER_PAGE}
              onPageChange={setPage}
              selectedId={selectedId}
              showImport={viewMode === 'import'}
              loading={loading}
              error={error}
              successMsg={successMsg}
              onSelectRow={setSelectedId}
              onUpdateRow={updateRow}
              onAddRow={addRow}
              extraAmountCols={extraAmountCols}
              onAddAmountCol={addAmountCol}
              onDelete={deleteSelected}
              onClearAll={clearAll}
              onSave={saveAll}
              onImport={importCSV}
              onExport={exportCSV}
            />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default CostGroup
