// ============================================================
// pages/GeneralInfo/sections/Plants.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { FormField } from '../../../components/ui/FormField';
import { TextInput } from '../../../components/ui/TextInput';
import { CollapsibleCard } from '../../../components/ui/CollapsibleCard';
import { RadioButtonGroup } from '../../../components/ui/RadioButtonGroup';
import { ActionButtons } from '../../../components/ui/ActionButtons';
import type { Plant } from '../../../types/generalInfo';

interface Props {
  plants: Plant[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Omit<Plant, 'id' | 'cost_auditor'>, value: string) => void;
  onUpdateCostAuditor: (id: string, field: keyof Plant['cost_auditor'], value: string) => void;
  onDelete: (id: string) => void;
}

const SECTOR_OPTIONS = [
  { label: 'Manufacturing', value: 'Manufacturing' },
  { label: 'Service', value: 'Service' },
  { label: 'Trading', value: 'Trading' },
];

const YES_NO_OPTIONS = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
];

export const Plants: React.FC<Props> = ({
  plants,
  onAdd,
  onUpdate,
  onUpdateCostAuditor,
  onDelete,
}) => (
  <SectionCard
    title="Plants"
    action={
      <button
        type="button"
        onClick={onAdd}
        className="px-4 py-1.5 text-sm font-medium bg-blue-500 text-white rounded-md
          hover:bg-blue-600 transition-colors"
      >
        + Add
      </button>
    }
  >
    {plants.length === 0 && (
      <p className="text-sm text-gray-400 text-center py-4">
        No plants added yet. Click "+ Add" to add a plant.
      </p>
    )}

    {plants.map((plant, index) => (
      <CollapsibleCard key={plant.id} title={`Plant ${index + 1}`} defaultOpen>
        <FormField label="Name of Plant">
          <TextInput
            value={plant.name}
            onChange={(e) => onUpdate(plant.id, 'name', e.target.value)}
            placeholder="Plant Name"
          />
        </FormField>

        <FormField label="Plant Code">
          <TextInput
            value={plant.plant_code}
            onChange={(e) => onUpdate(plant.id, 'plant_code', e.target.value)}
            placeholder="Plant Code"
          />
        </FormField>

        <FormField label="Address">
          <TextInput
            value={plant.address}
            onChange={(e) => onUpdate(plant.id, 'address', e.target.value)}
            placeholder="Plant Address"
          />
        </FormField>

        <FormField label="Business Sector">
          <RadioButtonGroup
            options={SECTOR_OPTIONS}
            value={plant.business_sector}
            onChange={(val) => onUpdate(plant.id, 'business_sector', val)}
          />
        </FormField>

        <FormField label="Name of Plant Head">
          <TextInput
            value={plant.plant_head_name}
            onChange={(e) => onUpdate(plant.id, 'plant_head_name', e.target.value)}
            placeholder="Plant Head Name"
          />
        </FormField>

        {/* Cost Auditor Box */}
        <FormField label="Name of Cost Auditor">
          <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-md border border-gray-200">
            <TextInput
              value={plant.cost_auditor.name}
              onChange={(e) => onUpdateCostAuditor(plant.id, 'name', e.target.value)}
              placeholder="Name"
            />
            <TextInput
              value={plant.cost_auditor.frn_no}
              onChange={(e) => onUpdateCostAuditor(plant.id, 'frn_no', e.target.value)}
              placeholder="FRN No."
            />
            <TextInput
              value={plant.cost_auditor.signing_partner}
              onChange={(e) => onUpdateCostAuditor(plant.id, 'signing_partner', e.target.value)}
              placeholder="Name of Signing Partner"
            />
            <TextInput
              value={plant.cost_auditor.membership_no}
              onChange={(e) => onUpdateCostAuditor(plant.id, 'membership_no', e.target.value)}
              placeholder="Membership No."
            />
          </div>
        </FormField>

        <FormField label="Plant under Cost Audit">
          <RadioButtonGroup
            options={YES_NO_OPTIONS}
            value={plant.covered_under_cost_audit}
            onChange={(val) => onUpdate(plant.id, 'covered_under_cost_audit', val)}
          />
        </FormField>

        <FormField label="Plant under Cost Record">
          <RadioButtonGroup
            options={YES_NO_OPTIONS}
            value={plant.covered_under_cost_records}
            onChange={(val) => onUpdate(plant.id, 'covered_under_cost_records', val)}
          />
        </FormField>

        <FormField label="GSTIN No.">
          <TextInput
            value={plant.gstin}
            onChange={(e) => onUpdate(plant.id, 'gstin', e.target.value)}
            placeholder="GSTIN"
          />
        </FormField>

        <ActionButtons
          showEdit={false}
          onDelete={() => onDelete(plant.id)}
          showSave={false}
        />
      </CollapsibleCard>
    ))}
  </SectionCard>
);