// Path: src/pages/VariableOfApportion/index.tsx

import React from 'react'
import { useVariableOfApportion } from '../../hooks/useVariableOfApportion'
import { ParentInfoCard } from './sections/ParentInfoCard'
import { VariableTable } from './sections/VariableTable'
import { FilterGate } from '../../components/FilterGate'

const VariableOfApportion: React.FC = () => {
  const {
    parent, rows, selectedCode, setSelectedCode,
    loading, error,
    updateVariable, handleDelete, handleSave,
  } = useVariableOfApportion()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate>
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Variable of Apportion
          </h1>

          {parent && <ParentInfoCard parent={parent} />}

          {loading && <div className="text-center py-10 text-gray-400">Loading...</div>}
          {error && <div className="px-4 py-2 bg-red-100 text-red-700 rounded text-sm mb-4">{error}</div>}

          {!loading && (
            <VariableTable
              rows={rows}
              selectedCode={selectedCode}
              onSelectRow={setSelectedCode}
              onUpdateVariable={updateVariable}
              onDelete={handleDelete}
              onSave={handleSave}
            />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default VariableOfApportion
