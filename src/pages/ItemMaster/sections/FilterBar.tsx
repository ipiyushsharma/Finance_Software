// Path: src/pages/ItemMaster/sections/FilterBar.tsx
// ============================================================

import React from 'react'

interface Plant {
  id: number
  name: string
  address: string
}

interface Props {
  plants: Plant[]
  selectedPlant: string
  onPlantChange: (value: string) => void
  periodFrom: string
  periodTo: string
  onPeriodFromChange: (value: string) => void
  onPeriodToChange: (value: string) => void
  financialType: string
  onFinancialTypeChange: (value: string) => void
  customYear: string
  onCustomYearChange: (value: string) => void
  financialReporting: string
  onFinancialReportingChange: (value: string) => void
  onLoad: () => void
  isLoading: boolean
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
  isLoading,
}) => (
  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200 mb-4">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">🏭 Plant Location</label>
        <select
          value={selectedPlant}
          onChange={e => onPlantChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        >
          <option value="">-- Select Plant --</option>
          {plants.map(plant => (
            <option key={plant.id} value={plant.name}>
              {plant.name}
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
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">📅 Period To</label>
        <input
          type="date"
          value={periodTo}
          onChange={e => onPeriodToChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">📊 Financial Year</label>
        <select
          value={financialType}
          onChange={e => onFinancialTypeChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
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
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">📋 Financial Reporting</label>
        <select
          value={financialReporting}
          onChange={e => onFinancialReportingChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        >
          <option value="">-- Select Type --</option>
          <option value="Standalone">Standalone</option>
          <option value="Consolidated">Consolidated</option>
          <option value="Cumulative">Cumulative</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          onClick={onLoad}
          disabled={isLoading}
          className={`w-full px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
            isLoading ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isLoading ? '⏳ Loading...' : '🔍 Load'}
        </button>
      </div>
    </div>
  </div>
)

