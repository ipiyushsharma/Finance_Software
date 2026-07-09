import React from 'react'
import { FilterGate } from '../../components/FilterGate'
import MainContent from './sections/MainContent'

const CostB2 = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Cost B2</h1>
      <FilterGate>
        <MainContent />
      </FilterGate>
    </div>
  )
}

export default CostB2
