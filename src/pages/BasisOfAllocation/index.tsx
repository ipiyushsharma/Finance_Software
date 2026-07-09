// Path: src/pages/BasisOfAllocation/index.tsx

import React from 'react'
import { useBasisOfAllocation } from '../../hooks/useBasisOfAllocation'
import { HeadSelector } from './sections/HeadSelector'
import { AllocationTable } from './sections/AllocationTable'
import { FilterSelector } from '../../components/FilterSelector'

const BasisOfAllocation: React.FC = () => {
  const {
    selectedHead, setSelectedHead,
    rows, selectedId, setSelectedId,
    loading, error, successMsg,
    handleBaseSelect, handleEdit, handleSave, handleDelete,
  } = useBasisOfAllocation()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector />
      <div className="max-w-5xl mx-auto mt-2">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Create Basis of Allocation
        </h1>

        <HeadSelector value={selectedHead} onChange={setSelectedHead} />

        {loading && (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        )}

        {!loading && selectedHead && (
          <AllocationTable
            rows={rows}
            selectedId={selectedId}
            onSelectRow={setSelectedId}
            onBaseSelect={handleBaseSelect}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSave={handleSave}
            error={error}
            successMsg={successMsg}
          />
        )}
      </div>
    </div>
  )
}

export default BasisOfAllocation
