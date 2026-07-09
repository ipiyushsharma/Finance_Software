// Path: src/pages/Dashboard/sections/PeriodCard.tsx

import React from 'react'

interface Props {
  periodFrom: string
  periodTo: string
  periodValid: boolean
  onFromChange: (val: string) => void
  onToChange: (val: string) => void
}

export const PeriodCard: React.FC<Props> = ({
  periodFrom, periodTo, periodValid, onFromChange, onToChange,
}) => {
  const getDayDiff = () => {
    if (!periodFrom || !periodTo) return null
    const diff = Math.floor((new Date(periodTo).getTime() - new Date(periodFrom).getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const dayDiff = getDayDiff()

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-2 mb-4">
        📅 Period
      </h2>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">From Date</label>
          <input type="date" value={periodFrom} onChange={e => onFromChange(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm
              focus:ring-2 focus:ring-blue-400 outline-none focus:border-blue-400 transition-colors" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">To Date</label>
          <input type="date" value={periodTo}
            min={periodFrom || ''}
            onChange={e => onToChange(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm
              focus:ring-2 focus:ring-blue-400 outline-none focus:border-blue-400 transition-colors" />
        </div>

        {/* Day diff indicator */}
        {dayDiff !== null && (
          <div className={`px-3 py-2 rounded-lg text-sm font-medium
            ${periodValid
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-600'}`}>
            {periodValid
              ? `✅ ${dayDiff} days selected`
              : `⚠️ ${dayDiff} days — minimum 30 days required`}
          </div>
        )}
      </div>
    </div>
  )
}