// Path: src/components/reports/SignatureSection.tsx

import React, { useMemo } from 'react'
import type { ReportBase } from '../../types/reports'

interface Props {
  base:     ReportBase
  onUpdate: (field: keyof ReportBase, value: string) => void
  onEdit:   () => void
  onSave:   () => void
  saving?:  boolean
}

export const SignatureSection: React.FC<Props> = ({ base, onUpdate, onEdit, onSave, saving }) => {
  const currentDate = useMemo(() => {
    const date = new Date()
    const day = date.getDate()
    const suffix = ["th", "st", "nd", "rd"][((day % 10 > 3) || (Math.floor(day % 100 / 10) === 1)) ? 0 : day % 10]
    const month = date.toLocaleString('en-US', { month: 'long' })
    const year = date.getFullYear()
    return `${day}${suffix} ${month}, ${year}`
  }, [])

  return (
    <div className="mt-8 pt-8 border-t border-gray-200">
      <div className="flex justify-between items-start px-4 md:px-12">
        {/* Left — Cost Auditor */}
        <div className="flex flex-col w-64">
          <div className="h-16 flex items-end mb-2">
            <span className="text-xl font-medium text-gray-800 italic" style={{ fontFamily: 'Georgia, serif' }}>
              {base.cost_auditor_name || ''}
            </span>
          </div>
          <div className="w-full border-t border-gray-400 mb-2"></div>
          <span className="text-sm font-semibold text-gray-700">Cost Auditor</span>
          <span className="text-xs text-gray-500 mt-1">
            Membership No: <span className="text-gray-700 font-medium">{base.membership_number || '-'}</span>
          </span>
          <span className="text-xs text-gray-500 mt-1">
            Date: <span className="text-gray-700 font-medium">{currentDate}</span>
          </span>
        </div>

        {/* Right — Director */}
        <div className="flex flex-col w-64">
          <div className="h-16 flex items-end mb-2">
            <span className="text-xl font-medium text-gray-800 italic" style={{ fontFamily: 'Georgia, serif' }}>
              {base.director_name || ''}
            </span>
          </div>
          <div className="w-full border-t border-gray-400 mb-2"></div>
          <span className="text-sm font-semibold text-gray-700">Director</span>
          <span className="text-xs text-gray-500 mt-1">
            DIN Number: <span className="text-gray-700 font-medium">{base.din_number || '-'}</span>
          </span>
          <span className="text-xs text-gray-500 mt-1">
            Date: <span className="text-gray-700 font-medium">{currentDate}</span>
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-10">
        <button onClick={onEdit}
          className="px-5 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors">
          EDIT
        </button>
        <button onClick={onSave} disabled={saving}
          className="px-5 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium disabled:opacity-50 transition-colors">
          {saving ? 'Saving...' : 'SAVE'}
        </button>
      </div>
    </div>
  )
}