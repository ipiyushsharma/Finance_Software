// Path: src/pages/PrimaryAllocation/sections/PrimaryCalculation/sections/SelectedBaseInfo.tsx

import React from 'react'
import type { SelectedGL } from '../../../../../types/primaryAllocation'

interface Props { selectedGL: SelectedGL }

export const SelectedBaseInfo: React.FC<Props> = ({ selectedGL }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Selected Allocation Base
    </h2>
    <div className="grid grid-cols-3 gap-4">
      {[
        { label: 'Allocation Base', value: selectedGL.base },
        { label: 'GL Code', value: selectedGL.gl_code },
        { label: 'GL Description', value: selectedGL.gl_desc },
      ].map(item => (
        <div key={item.label} className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{item.label}</span>
          <span className="text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded px-3 py-2">
            {item.value || '-'}
          </span>
        </div>
      ))}
    </div>
  </div>
)