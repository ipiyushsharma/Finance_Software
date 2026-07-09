// Path: src/pages/Dashboard/sections/ReportingCard.tsx

import React from 'react'

const OPTIONS = ['Standalone', 'Consolidated', 'Cumulative'] as const

interface Props {
  selected: string
  onSelect: (val: string) => void
}

export const ReportingCard: React.FC<Props> = ({ selected, onSelect }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-4">
      📊 Financial Reporting
    </h2>
    <div className="flex flex-col gap-3">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        Select Type
      </label>
      <div className="flex flex-col gap-2">
        {OPTIONS.map(opt => (
          <button key={opt} onClick={() => onSelect(opt)}
            className={`w-full py-3 px-4 rounded-lg border-2 text-sm font-semibold
              transition-all duration-200
              ${selected === opt
                ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
              }`}>
            {opt}
          </button>
        ))}
      </div>
      {selected && (
        <div className="mt-1 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 font-medium">
          ✅ {selected}
        </div>
      )}
    </div>
  </div>
)