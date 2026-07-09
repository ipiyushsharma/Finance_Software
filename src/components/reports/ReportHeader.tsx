// Path: src/components/reports/ReportHeader.tsx
// Common header for all report screens

import React from 'react'
import type { ReportBase } from '../../types/reports'

interface Props {
  base:       ReportBase
  onUpdate:   (field: keyof ReportBase, value: string) => void
  showCin?:   boolean
}

export const ReportHeader: React.FC<Props> = ({ base, onUpdate, showCin = true }) => (
  <div className="grid grid-cols-[220px_1fr] gap-x-6 gap-y-3 items-center mb-4">
    <label className="text-sm font-medium text-gray-600">Name of Company:</label>
    <input
      value={base.company_name}
      onChange={e => onUpdate('company_name', e.target.value)}
      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
    />

    <label className="text-sm font-medium text-gray-600">Period of Reporting:</label>
    <div className="flex items-center gap-2">
      <input type="date" value={base.period_from}
        onChange={e => onUpdate('period_from', e.target.value)}
        className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
      <span className="text-gray-400">—</span>
      <input type="date" value={base.period_to}
        onChange={e => onUpdate('period_to', e.target.value)}
        className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
    </div>

    {showCin && (
      <>
        <label className="text-sm font-medium text-gray-600">CIN:</label>
        <input value={base.cin}
          onChange={e => onUpdate('cin', e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </>
    )}
  </div>
)