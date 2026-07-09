// Path: src/pages/VariableOfApportion/sections/ParentInfoCard.tsx

import React from 'react'
import type { SelectedParent } from '../../../types/allocation'

interface Props { parent: SelectedParent }

export const ParentInfoCard: React.FC<Props> = ({ parent }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
    <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
      Selected Cost Center
    </h2>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {[
        { label: 'Cost Center Head', value: parent.head },
        { label: 'Cost Center Code', value: parent.code },
        { label: 'Cost Center Name', value: parent.name },
        { label: 'Department', value: parent.additional_info || '-' },
        { label: 'Base Selected', value: parent.base },
      ].map(item => (
        <div key={item.label} className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{item.label}</span>
          <span className="text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded px-3 py-2">
            {item.value || '-'}
          </span>
        </div>
      ))}
    </div>
  </div>
)