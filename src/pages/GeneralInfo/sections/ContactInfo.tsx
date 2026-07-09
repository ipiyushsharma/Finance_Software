// ============================================================
// pages/GeneralInfo/sections/ContactInfo.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { FormField } from '../../../components/ui/FormField';
import { TextInput } from '../../../components/ui/TextInput';
import type { ContactInfo as ContactInfoType } from '../../../types/generalInfo';

interface Props {
  data: ContactInfoType;
  onChange: (field: keyof ContactInfoType, value: string) => void;
}

export const ContactInfo: React.FC<Props> = ({ data, onChange }) => (
  <SectionCard title="Contact Information">
    <div className="flex gap-6">
      {/* Left: fields */}
      <div className="flex-1">
        <FormField label="Phone No.">
          <TextInput
            value={data.phone_no}
            onChange={(e) => onChange('phone_no', e.target.value)}
            placeholder="Phone"
          />
        </FormField>

        <FormField label="Telephone">
          <TextInput
            value={data.telephone}
            onChange={(e) => onChange('telephone', e.target.value)}
            placeholder="Telephone"
          />
        </FormField>

        <FormField label="Website">
          <TextInput
            value={data.website}
            onChange={(e) => onChange('website', e.target.value)}
            placeholder="https://..."
          />
        </FormField>

        <FormField label="Email">
          <TextInput
            type="email"
            value={data.contact_email}
            onChange={(e) => onChange('contact_email', e.target.value)}
            placeholder="Contact Email"
          />
        </FormField>

        <FormField label="Emergency Contact">
          <TextInput
            value={data.emergency_contact}
            onChange={(e) => onChange('emergency_contact', e.target.value)}
            placeholder="Emergency Contact"
          />
        </FormField>
      </div>

      {/* Right: remarks */}
      <div className="w-56">
        <label className="text-sm font-medium text-gray-600 block mb-1">Remarks</label>
        <textarea
          value={data.remarks}
          onChange={(e) => onChange('remarks', e.target.value)}
          placeholder="Remarks..."
          className="w-full h-32 px-3 py-2 text-sm border border-gray-300 rounded-md resize-vertical
            focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
        />
      </div>
    </div>
  </SectionCard>
);