// Path: src/pages/CostCenters/sections/CreateForm.tsx
// ============================================================

import React from 'react'
import { SectionCard } from '../../../components/ui/SectionCard'
import { TextInput } from '../../../components/ui/TextInput'
import { SelectInput } from '../../../components/ui/SelectInput'
import { DashboardInfoBar } from './DashboardInfoBar'
import type { CostCenterHead, DashboardSelections } from '../../../types/costCenter'

const HEAD_OPTIONS = [
  { label: 'Select Type', value: '' },
  { label: 'Production', value: 'Production' },
  { label: 'Utility', value: 'Utility' },
  { label: 'Support Center', value: 'Support Center' },
  { label: 'Cost Pool', value: 'Cost Pool' },
]

interface Props {
  code: string; setCode: (v: string) => void
  name: string; setName: (v: string) => void
  head: CostCenterHead; setHead: (v: CostCenterHead) => void
  onAdd: () => void
  dashboardInfo: DashboardSelections
}

export const CreateForm: React.FC<Props> = ({ code, setCode, name, setName, head, setHead, onAdd, dashboardInfo }) => (
  <SectionCard title="Add Cost Center">
    <DashboardInfoBar info={dashboardInfo} />
    <div className="flex gap-4 flex-wrap items-end">
      <div className="flex flex-col gap-1 min-w-52">
        <label className="text-sm font-medium text-gray-600">Cost Center Code</label>
        <TextInput value={code} onChange={e => setCode(e.target.value)} placeholder="Enter Code" />
      </div>
      <div className="flex flex-col gap-1 min-w-52">
        <label className="text-sm font-medium text-gray-600">Cost Center Name</label>
        <TextInput value={name} onChange={e => setName(e.target.value)} placeholder="Enter Name" />
      </div>
      <div className="flex flex-col gap-1 min-w-52">
        <label className="text-sm font-medium text-gray-600">Cost Center Head</label>
        <SelectInput
          options={HEAD_OPTIONS}
          value={head}
          onChange={e => setHead(e.target.value as CostCenterHead)}
        />
      </div>
      <button onClick={onAdd}
        className="px-6 py-2 bg-blue-500 text-white font-medium rounded-md hover:bg-blue-600 transition-colors">
        Add
      </button>
    </div>
  </SectionCard>
)