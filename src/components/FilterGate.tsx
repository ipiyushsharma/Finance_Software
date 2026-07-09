// FilterGate - Reusable wrapper component
// Shows FilterBar always. Shows children only when all 3 filters are selected.
// Usage: <FilterGate>{...page content...}</FilterGate>

import React, { useState, useCallback } from 'react'
import { FilterSelector } from './FilterSelector'

interface FilterValues {
  location: string
  periodFrom: string
  periodTo: string
  financialReporting: string
}

interface FilterGateProps {
  children: React.ReactNode
  /** Optional: called when filters change, so parent can use filter values */
  onFilterChange?: (filters: FilterValues) => void
  showConsolidate?: boolean
}

export const FilterGate: React.FC<FilterGateProps> = ({ children, onFilterChange, showConsolidate = true }) => {
  const [filters, setFilters] = useState<FilterValues>(() => ({
    location: localStorage.getItem('selectedLocation') || '',
    periodFrom: localStorage.getItem('selectedPeriodFrom') || '',
    periodTo: localStorage.getItem('selectedPeriodTo') || '',
    financialReporting: localStorage.getItem('selectedFinancialReporting') || '',
  }))

  const handleFilterChange = useCallback((vals: FilterValues) => {
    setFilters(vals)
    if (onFilterChange) onFilterChange(vals)
  }, [onFilterChange])

  const filtersComplete =
    !!filters.location &&
    !!filters.periodFrom &&
    !!filters.periodTo &&
    !!filters.financialReporting

  return (
    <>
      <FilterSelector onFilterChange={handleFilterChange} showConsolidate={showConsolidate} />
      
      {/* Show children only when all filters are selected */}
      {filtersComplete && (
        <div className="mt-4 animate-in fade-in duration-700">
          {children}
        </div>
      )}
    </>
  )
}
