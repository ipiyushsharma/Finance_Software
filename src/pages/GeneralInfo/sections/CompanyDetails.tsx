// Path: src/pages/GeneralInfo/sections/CompanyDetails.tsx
// ============================================================

import React from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'
import { FormField } from '../../../components/ui/FormField'
import { TextInput } from '../../../components/ui/TextInput'
import type { CompanyDetails as CompanyDetailsType } from '../../../types/generalInfo'

interface Props {
  data: CompanyDetailsType
  onChange: (field: keyof CompanyDetailsType, value: string) => void
  onPrefill: (cin: string) => void
  prefillLoading: boolean
  prefillMsg: string
}

export const CompanyDetails: React.FC<Props> = ({
  data, onChange, onPrefill, prefillLoading, prefillMsg
}) => (
  <SectionCard title="Company Details">

    {/* CIN + Prefill */}
    <div className="flex items-center gap-4 mb-4">
      <label className="w-48 shrink-0 text-sm text-gray-600">CIN No.</label>
      <div className="flex gap-2 flex-1">
        <TextInput
          value={data.cin}
          onChange={e => onChange('cin', e.target.value)}
          placeholder="CIN auto-filled from login"
          className="bg-blue-50 font-medium"
        />
        <button
          type="button"
          onClick={() => onPrefill(data.cin)}
          disabled={prefillLoading}
          className="px-4 py-2 text-sm font-medium bg-blue-500 text-white rounded
            hover:bg-blue-600 transition-colors whitespace-nowrap disabled:opacity-50"
        >
          {prefillLoading ? 'Loading...' : 'Prefill'}
        </button>
      </div>
    </div>

    {/* Prefill message */}
    {prefillMsg && (
      <div className={`mb-3 px-3 py-2 rounded text-sm font-medium
        ${prefillMsg.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
        {prefillMsg}
      </div>
    )}

    <FormField label="Name">
      <TextInput value={data.name} onChange={e => onChange('name', e.target.value)} placeholder="Company Name" />
    </FormField>
    <FormField label="Address">
      <TextInput value={data.address} onChange={e => onChange('address', e.target.value)} placeholder="Address" />
    </FormField>
    <FormField label="Email">
      <TextInput type="email" value={data.email} onChange={e => onChange('email', e.target.value)} placeholder="Email" />
    </FormField>
    <FormField label="Corporate Address">
      <TextInput value={data.corporate_address} onChange={e => onChange('corporate_address', e.target.value)} placeholder="Corporate Address" />
    </FormField>
    <FormField label="Registered Address">
      <TextInput value={data.registered_address} onChange={e => onChange('registered_address', e.target.value)} placeholder="Registered Address" />
    </FormField>
    <FormField label="PAN No.">
      <TextInput value={data.pan} onChange={e => onChange('pan', e.target.value)} placeholder="PAN" />
    </FormField>

    <div className="flex gap-2 mt-2 ml-52">
      <button className="px-4 py-1.5 text-sm bg-white text-gray-700 border border-gray-300 rounded hover:bg-gray-50">
        Edit
      </button>
      <button className="px-4 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600">
        Save
      </button>
    </div>
  </SectionCard>
)