// Simple FilterSelector wrapper - NO localStorage
import React from 'react'
import { FilterCards } from './FilterCards'

export interface FilterValues {
  location: string
  periodFrom: string
  periodTo: string
  financialReporting: string
}

interface FilterSelectorProps {
  onFilterChange?: (filters: FilterValues) => void
  showConsolidate?: boolean
}

export const FilterSelector: React.FC<FilterSelectorProps> = ({ onFilterChange, showConsolidate = false }) => {
  return <FilterCards onFilterChange={onFilterChange} showConsolidate={showConsolidate} />
}