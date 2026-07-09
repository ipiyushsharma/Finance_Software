import React, { useState } from 'react'
import { FilterGate } from '../../components/FilterGate'
import { AbsorptionBaseOptionSelector } from './sections/AbsorptionBaseOptionSelector'
import { AbsorptionBaseTable } from './sections/AbsorptionBaseTable'

type ViewMode = 'option' | 'create' | 'import'

const AbsorptionBase: React.FC = () => {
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
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Absorption Base</h1>

          {viewMode === 'option' && (
            <AbsorptionBaseOptionSelector
              viewMode={selectedMode}
              onSelect={(mode) => setSelectedMode(mode)}
              onProceed={handleProceed}
            />
          )}

          {(viewMode === 'create' || viewMode === 'import') && (
            <AbsorptionBaseTable mode={viewMode} />
          )}
        </div>
      </FilterGate>
    </div>
  )
}

export default AbsorptionBase
