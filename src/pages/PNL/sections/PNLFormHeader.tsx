// Path: src/pages/PNL/sections/PNLFormHeader.tsx
// ============================================================

import React from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'
import type { PNLFormData } from '../../../types/pnl'

interface Props {
  form: PNLFormData
  onChange: <K extends keyof PNLFormData>(field: K, value: PNLFormData[K]) => void
  cin: string
}

export const PNLFormHeader: React.FC<Props> = ({ form, cin }) => (
  <SectionCard title="">

    {/* Company Header */}
    <div className="text-center my-6">
      <h3 className="text-lg font-bold text-gray-800">{form.company_name}</h3>
      <p className="text-sm text-gray-500">CIN No- {cin}</p>
      <h4 className="text-base font-semibold text-blue-600 mt-1">
        Statement of {form.consolidate} Profit & Loss for the Year of {(() => {
          const date = form.periodTo
          if (!date) return ''
          const parts = date.split('-')
          if (parts.length >= 2) {
            const month = parseInt(parts[1])
            const year = parseInt(parts[0])
            if (month >= 1 && month <= 3) {
              return `${year - 1}-${String(year).slice(-2)}`
            } else {
              return `${year}-${String(year + 1).slice(-2)}`
            }
          }
          const slashParts = date.split('/')
          if (slashParts.length === 3) {
            const mon = parseInt(slashParts[1])
            const yr = parseInt(slashParts[2])
            if (mon >= 1 && mon <= 3) {
              return `${yr - 1}-${String(yr).slice(-2)}`
            } else {
              return `${yr}-${String(yr + 1).slice(-2)}`
            }
          }
          return date
        })()}
      </h4>
    </div>
  </SectionCard>
)
