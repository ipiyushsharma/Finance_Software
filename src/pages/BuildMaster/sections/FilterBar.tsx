// Path: src/pages/BuildMaster/sections/FilterBar.tsx
// Same as ItemMaster FilterBar (teal theme)

import React from 'react'

interface Plant {
  id: number
  name: string
  address: string
}

interface Props {
  plants: Plant[]
  selectedPlant: string
  onPlantChange: (v: string) => void
  periodFrom: string
  periodTo: string
  onPeriodFromChange: (v: string) => void
  onPeriodToChange: (v: string) => void
  financialType: string
  onFinancialTypeChange: (v: string) => void
  customYear: string
  onCustomYearChange: (v: string) => void
  financialReporting: string
  onFinancialReportingChange: (v: string) => void
  onLoad: () => void
}

export const FilterBar: React.FC<Props> = ({
  plants,
  selectedPlant,
  onPlantChange,
  periodFrom,
  periodTo,
  onPeriodFromChange,
  onPeriodToChange,
  financialType,
  onFinancialTypeChange,
  customYear,
  onCustomYearChange,
  financialReporting,
  onFinancialReportingChange,
  onLoad,
}) => {
  return (
    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-4 rounded-lg border border-teal-200 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">🏭 Plant Location</label>
          <select
            value={selectedPlant}
            onChange={e => onPlantChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          >
            <option value="">-- Select Plant --</option>
            {plants.map(p => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">📅 Period From</label>
          <input
            type="date"
            value={periodFrom}
            onChange={e => onPeriodFromChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">📅 Period To</label>
          <input
            type="date"
            value={periodTo}
            onChange={e => onPeriodToChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">📊 Financial Year</label>
          <select
            value={financialType}
            onChange={e => onFinancialTypeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          >
            <option value="year">Full Year</option>
            <option value="half-year">Half Year</option>
            <option value="quarter">Quarter</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">🔢 Year (Optional)</label>
          <input
            type="text"
            value={customYear}
            onChange={e => onCustomYearChange(e.target.value)}
            placeholder="e.g., 2024-25"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">📋 Financial Reporting</label>
          <select
            value={financialReporting}
            onChange={e => onFinancialReportingChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
          >
            <option value="">-- Select Type --</option>
            <option value="Standalone">Standalone</option>
            <option value="Consolidated">Consolidated</option>
            <option value="Cumulative">Cumulative</option>
          </select>
        </div>
        <div className="flex items-end col-span-2">
          <button
            onClick={onLoad}
            className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
          >
            🔍 Load
          </button>
        </div>
      </div>
    </div>
  )
}

