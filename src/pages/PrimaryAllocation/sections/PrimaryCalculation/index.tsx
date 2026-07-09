// Path: src/pages/PrimaryAllocation/sections/PrimaryCalculation/index.tsx

import React from 'react'
import { usePrimaryCalculation } from '../../../../hooks/usePrimaryCalculation'
import { SelectedBaseInfo } from './sections/SelectedBaseInfo'
import { VariableTable } from './sections/VariableTable'

const PrimaryCalculation: React.FC = () => {
  const {
    selectedGL, rows, selectedCode, setSelectedCode,
    loading, error,
    updateVariable, handleDelete, handleSave, handleExport, handleImport,
  } = usePrimaryCalculation()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Primary Calculation
        </h1>

        {selectedGL && <SelectedBaseInfo selectedGL={selectedGL} />}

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
            onExport={handleExport}
            onImport={handleImport}
          />
        )}
      </div>
    </div>
  )
}

export default PrimaryCalculation