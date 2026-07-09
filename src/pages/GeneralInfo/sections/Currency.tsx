// ============================================================
// pages/GeneralInfo/sections/Currency.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { FormField } from '../../../components/ui/FormField';
import { TextInput } from '../../../components/ui/TextInput';
import { SelectInput } from '../../../components/ui/SelectInput';
import type { CurrencyInfo } from '../../../types/generalInfo';

const ROUND_OFF_OPTIONS = [
  { label: 'Actual', value: 'Actual' },
  { label: 'Thousands', value: 'Thousands' },
  { label: 'Lakhs', value: 'Lakhs' },
  { label: 'Millions', value: 'Millions' },
];

interface Props {
  data: CurrencyInfo;
  onChange: (field: keyof CurrencyInfo, value: string) => void;
}

export const Currency: React.FC<Props> = ({ data, onChange }) => (
  <SectionCard title="Currency & Rounding">
    <FormField label="Reporting Currency">
      <TextInput
        value={data.reporting_currency}
        onChange={(e) => onChange('reporting_currency', e.target.value)}
        placeholder="e.g. INR"
      />
    </FormField>

    <FormField label="Round Off Level">
      <SelectInput
        options={ROUND_OFF_OPTIONS}
        value={data.round_off_level}
        onChange={(e) => onChange('round_off_level', e.target.value)}
      />
    </FormField>
  </SectionCard>
);