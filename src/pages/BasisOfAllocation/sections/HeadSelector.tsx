// Path: src/pages/BasisOfAllocation/sections/HeadSelector.tsx

import React from 'react'
import type { CostCenterHead } from '../../../types/allocation'

const HEADS: CostCenterHead[] = ['Cost Pool', 'Support Center', 'Utility', 'Production']

interface Props {
  value: CostCenterHead
  onChange: (v: CostCenterHead) => void
}

export const HeadSelector: React.FC<Props> = ({ value, onChange }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Select Cost Center Head
    </h2>
    <select
      value={value}
      onChange={e => onChange(e.target.value as CostCenterHead)}
      className="w-72 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
    >
      <option value="">Select Head</option>
      {HEADS.map(h => <option key={h} value={h}>{h}</option>)}
    </select>
  </div>
)