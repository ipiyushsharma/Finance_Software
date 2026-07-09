// Path: src/pages/PrimaryAllocation/sections/OptionSelector.tsx

import React from 'react'
import type { PrimaryOption } from '../../../types/primaryAllocation'

const OPTIONS = [
  { value: 'allocate' as PrimaryOption, icon: '📊', title: 'Allocate Base', desc: 'Fetch GL data and assign base' },
  { value: 'import' as PrimaryOption, icon: '📁', title: 'Import', desc: 'Upload GL entries via CSV' },
]

interface Props {
  selected: PrimaryOption
  onSelect: (v: PrimaryOption) => void
  onProceed: () => void
}

export const OptionSelector: React.FC<Props> = ({ selected, onSelect, onProceed }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-6">
      Choose Option
    </h2>
    <div className="grid grid-cols-2 gap-6">
      {OPTIONS.map(opt => (
        <label key={opt.value} className="cursor-pointer">
          <input type="radio" name="primaryOption" value={opt.value} className="hidden"
            checked={selected === opt.value} onChange={() => onSelect(opt.value)} />
          <div className={`border-2 rounded-xl p-6 text-center transition-all duration-200
            ${selected === opt.value
              ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
              : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-1'
            }`}>
            <div className="text-3xl mb-2">{opt.icon}</div>
            <h3 className="text-sm font-semibold text-gray-800">{opt.title}</h3>
            <p className="text-xs text-gray-500 mt-1">{opt.desc}</p>
          </div>
        </label>
      ))}
    </div>
    <div className="flex justify-center mt-6">
      <button onClick={onProceed}
        className="px-10 py-2.5 bg-blue-500 text-white font-semibold rounded-lg
          hover:bg-blue-600 transition-colors">
        Proceed
      </button>
    </div>
  </div>
)