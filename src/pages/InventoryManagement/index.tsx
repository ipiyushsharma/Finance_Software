import React, { useState } from 'react'
import { FilterGate } from '../../components/FilterGate'
import { InventoryOptionSelector } from './sections/InventoryOptionSelector'
import { InventoryTable } from './sections/InventoryTable'

type ViewMode = 'option' | 'create' | 'import'

const InventoryManagement: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('option')
  const [selectedMode, setSelectedMode] = useState<'create' | 'import'>('create')

  const handleProceed = (mode: 'create' | 'import') => {
    setSelectedMode(mode)
    setViewMode(mode)
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate showConsolidate={false}>
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Inventory Management</h1>

          {viewMode === 'option' && (
            <InventoryOptionSelector
              viewMode={selectedMode}
              onSelect={(mode) => setSelectedMode(mode)}
              onProceed={handleProceed}
            />
          )}

          {(viewMode === 'create' || viewMode === 'import') && (
            <InventoryTable mode={viewMode} />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default InventoryManagement
