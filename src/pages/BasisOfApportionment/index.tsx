// Path: src/pages/BasisOfApportionment/index.tsx

import React from 'react'
import { useBasisOfApportionment } from '../../hooks/useBasisOfApportionment'
import { ApportionmentTable } from './sections/ApportionmentTable'
import { FilterSelector } from '../../components/FilterSelector'

const BasisOfApportionment: React.FC = () => {
  const {
    rows, selectedId, setSelectedId,
    loading, error, successMsg,
    updateVariable, handleDelete, handleSave,
  } = useBasisOfApportionment()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterSelector />
      <div className="max-w-6xl mx-auto mt-2">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Create Basis of Apportionment
        </h1>

        {loading && <div className="text-center py-10 text-gray-400">Loading...</div>}

        {!loading && (
          <ApportionmentTable
            rows={rows as Parameters<typeof ApportionmentTable>[0]['rows']}
            selectedId={selectedId}
            onSelectRow={setSelectedId}
            onUpdateVariable={updateVariable}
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

export default BasisOfApportionment
