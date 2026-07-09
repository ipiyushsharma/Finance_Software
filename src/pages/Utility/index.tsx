// Path: src/pages/Utility/index.tsx
// ============================================================

import React from 'react'
import { useUtility } from '../../hooks/useUtility'
import { FilterGate } from '../../components/FilterGate'
import { UtilitySelector } from './sections/UtilitySelector'
import { TopInfoSection } from './sections/TopInfoSection'
import { UtilityTable } from './sections/UtilityTable'
import { TransferSection } from './sections/TransferSection'

const Utility: React.FC = () => {
  const {
    selectedUtility, setSelectedUtility,
    customUtilities, showAddModal, setShowAddModal, addCustomUtility,
    topInfo, updateTopInfo,
    rows, updateRow,
    row10, updateRow10,
    row9Value, row11Value,
    transfers,
    addTransferRow, deleteTransferRow, updateTransferRow,
    loading, successMsg, error,
    saveAll,
  } = useUtility()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Utility</h1>

          {/* Utility Type Selector */}
          <UtilitySelector
            selected={selectedUtility}
            customUtilities={customUtilities}
            showAddModal={showAddModal}
            onSelect={setSelectedUtility}
            onOpenModal={() => setShowAddModal(true)}
            onCloseModal={() => setShowAddModal(false)}
            onCreateUtility={addCustomUtility}
          />

          {/* Top Info */}
          <TopInfoSection
            utilityType={selectedUtility}
            topInfo={topInfo}
            onUpdate={updateTopInfo}
          />

          {/* Rows Table */}
          <UtilityTable
            rows={rows}
            row10={row10}
            row9Value={row9Value}
            row11Value={row11Value}
            onUpdateRow={updateRow}
            onUpdateRow10={updateRow10}
          />

          {/* Transfer Sections */}
          {transfers.map(section => (
            <TransferSection
              key={section.section_no}
              section={section}
              onAddRow={addTransferRow}
              onDeleteRow={deleteTransferRow}
              onUpdateRow={updateTransferRow}
            />
          ))}

          {error      && <p className="text-red-500 text-center mt-4">{error}</p>}
          {successMsg && <p className="text-green-600 text-center mt-4">{successMsg}</p>}

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={saveAll}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </FilterGate>
    </div>
  )
}

export default Utility
