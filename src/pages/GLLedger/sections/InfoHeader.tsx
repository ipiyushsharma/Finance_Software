// Path: src/pages/GLLedger/sections/InfoHeader.tsx
// ============================================================

import React from 'react'
import type { DashboardInfo } from '../../../types/glLedger'

interface Props { info: DashboardInfo }

export const InfoHeader: React.FC<Props> = ({ info }) => (
  <div className="flex gap-4 flex-wrap mb-4">
    {[
      { label: 'Location', value: info.location },
      { label: 'Period', value: info.periodFrom !== '-' && info.periodTo !== '-' ? `${info.periodFrom} to ${info.periodTo}` : '-' },
      { label: 'Financial', value: info.financial },
    ].map(item => (
      <div key={item.label} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm">
        <span className="text-xs text-gray-500 font-medium">{item.label}:</span>
        <span className="text-sm font-semibold text-gray-800">{item.value}</span>
      </div>
    ))}
  </div>
)