// Path: src/pages/BalanceSheet/sections/BSFormHeader.tsx
// ============================================================

import React from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'
import type { BSFormData } from '../../../types/balanceSheet'

interface Props {
  form: BSFormData
  onChange: <K extends keyof BSFormData>(field: K, value: BSFormData[K]) => void
  cin: string
}

export const BSFormHeader: React.FC<Props> = ({ form, cin }) => {
  return (
    <SectionCard title="">
    {/* <FormField label="Consolidate">
      <TextInput value={form.consolidate} onChange={e => onChange('consolidate', e.target.value)} />
    </FormField>

    <FormField label="Plant">
      <TextInput value={form.plant} onChange={e => onChange('plant', e.target.value)} />
    </FormField>

    <FormField label="Address of Plant">
      <TextInput value={form.plantAddress} onChange={e => onChange('plantAddress', e.target.value)} />
    </FormField>

    <FormField label="Financial Year">
      <div className="flex gap-2 items-center flex-1">
        <TextInput type="text" value={form.financialYearFrom} onChange={e => onChange('financialYearFrom', e.target.value)} placeholder="dd/mm/yyyy" />
        <span className="text-gray-400">-</span>
        <TextInput type="text" value={form.financialYearTo} onChange={e => onChange('financialYearTo', e.target.value)} placeholder="dd/mm/yyyy" />
      </div>
    </FormField>

    <FormField label="Period">
      <div className="flex gap-2 items-center flex-1">
        <TextInput type="text" value={form.periodFrom} onChange={e => onChange('periodFrom', e.target.value)} placeholder="dd/mm/yyyy" />
        <span className="text-gray-400">-</span>
        <TextInput type="text" value={form.periodTo} onChange={e => onChange('periodTo', e.target.value)} placeholder="dd/mm/yyyy" />
      </div>
    </FormField>

    <FormField label="FLAG">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-gray-600">ASSETS = LIAB</span>
        <div className="flex gap-2">
          {(['GREEN', 'RED'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => onChange('flag', f)}
              className={`px-4 py-1.5 text-sm font-semibold rounded transition-all
                ${form.flag === f
                  ? f === 'GREEN' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
    </FormField> */}

    {/* Company Header */}
    <div className="text-center my-6">
      <h3 className="text-xl font-bold text-gray-800">{form.company_name}</h3>
      <p className="text-sm text-gray-500">(CIN No- {cin})</p>
      <h4 className="text-base font-semibold text-blue-600 mt-2">
        {form.consolidate} Balance Sheet of {form.plant} year of {(() => {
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
            if (yr > 1000) {
              // yr = yr // Remove this redundant assignment
            }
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
  );
}