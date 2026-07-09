// FilterBar - Shows selected filters (read from localStorage)

import React, { useState, useEffect } from 'react'

interface FilterBarProps {
  onFilterChange?: (filters: FilterValues) => void
}

interface FilterValues {
  location: string
  periodFrom: string
  periodTo: string
  financialReporting: string
}

export const FilterBar: React.FC<FilterBarProps> = ({ onFilterChange }) => {
  const [location, setLocation] = useState('')
  const [periodFrom, setPeriodFrom] = useState('')
  const [periodTo, setPeriodTo] = useState('')
  const [financialReporting, setFinancialReporting] = useState('')
  const [plants, setPlants] = useState<{ name: string }[]>([])

  useEffect(() => {
    const cin = localStorage.getItem('cin') || ''
    if (!cin) return
    fetch(`/api/get-plants-for-gl-ledger/${cin}/`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setPlants(data)
      })
      .catch(() => setPlants([]))
  }, [])

  useEffect(() => {
    setLocation(localStorage.getItem('selectedLocation') || '')
    setPeriodFrom(localStorage.getItem('selectedPeriodFrom') || '')
    setPeriodTo(localStorage.getItem('selectedPeriodTo') || '')
    setFinancialReporting(localStorage.getItem('selectedFinancialReporting') || '')
  }, [])

  // Initially filters are empty - user must select them manually
  // Values are saved to localStorage for cross-screen persistence after selection

  // Save to localStorage when values change and notify parent
  const handleLocationChange = (val: string) => {
    setLocation(val)
    localStorage.setItem('selectedLocation', val)
    if (onFilterChange) {
      onFilterChange({ location: val, periodFrom, periodTo, financialReporting })
    }
  }

  const handlePeriodFromChange = (val: string) => {
    setPeriodFrom(val)
    localStorage.setItem('selectedPeriodFrom', val)
    if (onFilterChange) {
      onFilterChange({ location, periodFrom: val, periodTo, financialReporting })
    }
  }

  const handlePeriodToChange = (val: string) => {
    setPeriodTo(val)
    localStorage.setItem('selectedPeriodTo', val)
    if (onFilterChange) {
      onFilterChange({ location, periodFrom, periodTo: val, financialReporting })
    }
  }

  const handleFinancialReportingChange = (val: string) => {
    setFinancialReporting(val)
    localStorage.setItem('selectedFinancialReporting', val)
    if (onFilterChange) {
      onFilterChange({ location, periodFrom, periodTo, financialReporting: val })
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Location Select */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            🏭 Location
          </label>
          <select
            value={location}
            onChange={e => handleLocationChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none"
          >
            <option value="">-- Select Location --</option>
            {plants.map((p, i) => (
              <option key={i} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Period From */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            📅 Period From
          </label>
          <input
            type="date"
            value={periodFrom}
            onChange={e => handlePeriodFromChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none"
          />
        </div>

        {/* Period To */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            📅 Period To
          </label>
          <input
            type="date"
            value={periodTo}
            onChange={e => handlePeriodToChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none"
          />
        </div>

        {/* Financial Reporting */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            📊 Financial Reporting
          </label>
          <select
            value={financialReporting}
            onChange={e => handleFinancialReportingChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none"
          >
            <option value="">-- Select Type --</option>
            <option value="Standalone">Standalone</option>
            <option value="Consolidated">Consolidated</option>
            <option value="Cumulative">Cumulative</option>
          </select>
        </div>

      </div>
    </div>
  )
}
