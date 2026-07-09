// Path: src/pages/Dashboard/sections/PlantCard.tsx

import React from 'react'

interface Props {
  plants: { name: string }[]
  selected: string
  onSelect: (val: string) => void
}

export const PlantCard: React.FC<Props> = ({ plants, selected, onSelect }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-4">
      🏭 Plant / Location
    </h2>
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        Select Plant
      </label>
      <select
        value={selected}
        onChange={e => onSelect(e.target.value)}
        className="w-full p-3 border border-gray-200 rounded-lg text-sm
          focus:ring-2 focus:ring-blue-400 outline-none bg-white
          focus:border-blue-400 transition-colors">
        <option value="">-- Select Plant --</option>
        {plants.map((p, i) => (
          <option key={i} value={p.name}>{p.name}</option>
        ))}
      </select>
      {selected && (
        <div className="mt-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 font-medium">
          ✅ {selected}
        </div>
      )}
    </div>
  </div>
)