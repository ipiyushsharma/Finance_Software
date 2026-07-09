// Path: src/pages/CostCenters/sections/OptionSelector.tsx
// ============================================================

import React from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'

interface Props {
  selected: 'create' | 'import' | ''
  onSelect: (val: 'create' | 'import') => void
  onProceed: () => void
}

export const OptionSelector: React.FC<Props> = ({ selected, onSelect, onProceed }) => (
  <SectionCard title="Choose Option">
    <div className="grid grid-cols-2 gap-6 mt-4">
      {([
        { value: 'create' as const, icon: '➕', title: 'Create', desc: 'Create a new cost center manually' },
        { value: 'import' as const, icon: '📁', title: 'Import', desc: 'Upload cost centers using CSV file' },
      ]).map(opt => (
        <label key={opt.value} className="cursor-pointer">
          <input type="radio" name="option" value={opt.value} className="hidden"
            checked={selected === opt.value}
            onChange={() => onSelect(opt.value)}
          />
          <div className={`border-2 rounded-xl p-8 text-center transition-all duration-200
            ${selected === opt.value
              ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
              : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-1'
            }`}>
            <div className="text-4xl mb-3">{opt.icon}</div>
            <h3 className="text-lg font-semibold text-gray-800">{opt.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{opt.desc}</p>
          </div>
        </label>
      ))}
    </div>
    <div className="flex justify-center mt-8">
      <button onClick={onProceed}
        className="px-10 py-3 bg-blue-500 text-white font-semibold rounded-lg
          hover:bg-blue-600 transition-colors shadow-sm">
        Proceed
      </button>
    </div>
  </SectionCard>
)