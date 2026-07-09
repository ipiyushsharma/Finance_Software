// ============================================================
// pages/GeneralInfo/sections/Directors.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { FormField } from '../../../components/ui/FormField';
import { TextInput } from '../../../components/ui/TextInput';
import { CollapsibleCard } from '../../../components/ui/CollapsibleCard';
import { ActionButtons } from '../../../components/ui/ActionButtons';
import type { Director } from '../../../types/generalInfo';

interface Props {
  directors: Director[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Omit<Director, 'id'>, value: string) => void;
  onDelete: (id: string) => void;
}

export const Directors: React.FC<Props> = ({ directors, onAdd, onUpdate, onDelete }) => (
  <SectionCard
    title="Directors"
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
    {directors.length === 0 && (
      <p className="text-sm text-gray-400 text-center py-4">
        No directors added yet. Click "+ Add" to add a director.
      </p>
    )}

    {directors.map((director, index) => (
      <CollapsibleCard key={director.id} title={`Director ${index + 1}`} defaultOpen>
        <FormField label="Name">
          <TextInput
            value={director.name}
            onChange={(e) => onUpdate(director.id, 'name', e.target.value)}
            placeholder="Director Name"
          />
        </FormField>

        <FormField label="Designation">
          <TextInput
            value={director.designation}
            onChange={(e) => onUpdate(director.id, 'designation', e.target.value)}
            placeholder="Designation"
          />
        </FormField>

        <FormField label="DIN No.">
          <TextInput
            value={director.din_no}
            onChange={(e) => onUpdate(director.id, 'din_no', e.target.value)}
            placeholder="DIN Number"
          />
        </FormField>

        <ActionButtons
          showEdit={false}
          onDelete={() => onDelete(director.id)}
          showSave={false}
        />
      </CollapsibleCard>
    ))}
  </SectionCard>
);