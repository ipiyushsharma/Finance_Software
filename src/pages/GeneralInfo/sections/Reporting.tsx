// Path: src/pages/GeneralInfo/sections/Reporting.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { FormField } from '../../../components/ui/FormField';
import { TextInput } from '../../../components/ui/TextInput';
import type { ReportingInfo } from '../../../types/generalInfo';

interface Props {
  data: ReportingInfo;
  onChange: (field: keyof ReportingInfo, value: string) => void;
}

const YesNoButtons: React.FC<{
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled = false }) => (
  <div className="flex gap-2">
    <button
      type="button"
      onClick={() => onChange('Yes')}
      disabled={disabled}
      className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
        value === 'Yes'
          ? 'bg-green-500 text-white'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      Yes
    </button>
    <button
      type="button"
      onClick={() => onChange('No')}
      disabled={disabled}
      className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
        value === 'No'
          ? 'bg-red-500 text-white'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      No
    </button>
  </div>
);

export const Reporting: React.FC<Props> = ({ data, onChange }) => {
  const handleCostAuditChange = (value: string) => {
    onChange('covered_under_cost_audit', value);
    if (value === 'No') {
      onChange('covered_under_cost_records', 'No');
    }
  };

  const isCostRecordsDisabled = data.covered_under_cost_audit === 'No';

  return (
    <SectionCard title="Reporting">
      <div className="flex items-start gap-4 mb-3">
        <label className="w-56 shrink-0 text-sm font-medium text-gray-600 pt-2">
          Reporting Period
        </label>
        <div className="flex gap-3 flex-1 items-center">
          <TextInput
            type="text"
            value={data.reporting_period_from}
            onChange={(e) => onChange('reporting_period_from', e.target.value)}
            placeholder="dd/mm/yyyy"
          />
          <span className="text-gray-400 text-sm">–</span>
          <TextInput
            type="text"
            value={data.reporting_period_to}
            onChange={(e) => onChange('reporting_period_to', e.target.value)}
            placeholder="dd/mm/yyyy"
          />
        </div>
      </div>
      <FormField label="Head of Costing Dept.">
        <TextInput value={data.head_of_costing_dept} onChange={(e) => onChange('head_of_costing_dept', e.target.value)} placeholder="Name" />
      </FormField>
      <FormField label="Covered under Cost Audit">
        <YesNoButtons
          value={data.covered_under_cost_audit}
          onChange={handleCostAuditChange}
        />
      </FormField>
      <FormField label="Covered under Cost Records">
        <YesNoButtons
          value={data.covered_under_cost_records}
          onChange={(value) => onChange('covered_under_cost_records', value)}
          disabled={isCostRecordsDisabled}
        />
      </FormField>
      <FormField label="Date of Board Meeting">
        <TextInput type="text" value={data.date_of_board_meeting} onChange={(e) => onChange('date_of_board_meeting', e.target.value)} placeholder="dd/mm/yyyy" />
      </FormField>
    </SectionCard>
  );
};