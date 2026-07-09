import React, { useState } from 'react'
import { FilterGate } from '../../components/FilterGate'
import { OverheadProductOptionSelector } from './sections/OverheadProductOptionSelector'
import { OverheadProductTable } from './sections/OverheadProductTable'

type ViewMode = 'option' | 'create' | 'import'

const AbsorptionOfOverheadsOfProducts: React.FC = () => {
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
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Absorption of overheads of Products</h1>

          {viewMode === 'option' && (
            <OverheadProductOptionSelector
              viewMode={selectedMode}
              onSelect={(mode) => setSelectedMode(mode)}
              onProceed={handleProceed}
            />
          )}

          {(viewMode === 'create' || viewMode === 'import') && (
            <OverheadProductTable mode={viewMode} />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default AbsorptionOfOverheadsOfProducts


