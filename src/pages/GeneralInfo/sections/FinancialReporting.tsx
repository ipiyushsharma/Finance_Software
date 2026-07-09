// ============================================================
// pages/GeneralInfo/sections/FinancialReporting.tsx
// ============================================================

import React from 'react';
import { SectionCard } from '../../../components/ui/SectionCard';
import { RadioButtonGroup } from '../../../components/ui/RadioButtonGroup';
import { TextInput } from '../../../components/ui/TextInput';
import type {
  FinancialReporting as FinancialReportingType,
  FinancialReportingType as FRType,
  StandaloneSubtype,
} from '../../../types/generalInfo';

const FR_OPTIONS = [
  { label: 'Standalone', value: 'Standalone' },
  { label: 'Consolidated', value: 'Consolidated' },
  { label: 'Cumulative', value: 'Cumulative' },
];

const STANDALONE_SUB_OPTIONS = [
  { label: 'Plant', value: 'Plant' },
  { label: 'Consolidated Company', value: 'Consolidated Company' },
];

interface Props {
  data: FinancialReportingType;
  onTypeChange: (type: FRType) => void;
  onSubtypeChange: (subtype: StandaloneSubtype) => void;
  onDateRangeChange: (from: string, to: string) => void;
}

const DateRange: React.FC<{
  from: string;
  to: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
}> = ({ from, to, onFromChange, onToChange }) => (
  <div className="flex gap-4 items-center mt-3">
    <label className="text-sm font-medium text-gray-500">From</label>
    <TextInput type="text" value={from} onChange={(e) => onFromChange(e.target.value)} className="w-44" placeholder="dd/mm/yyyy" />
    <label className="text-sm font-medium text-gray-500">To</label>
    <TextInput type="text" value={to} onChange={(e) => onToChange(e.target.value)} className="w-44" placeholder="dd/mm/yyyy" />
  </div>
);

export const FinancialReporting: React.FC<Props> = ({
  data,
  onTypeChange,
  onSubtypeChange,
  onDateRangeChange,
}) => (
  <SectionCard title="Financial Reporting">
    {/* Main type buttons — full width */}
    <div className="flex gap-2">
      {FR_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onTypeChange(opt.value as FRType)}
          className={`flex-1 py-2 text-sm font-medium rounded-md border transition-all
            ${
              data.type === opt.value
                ? 'bg-green-500 text-white border-green-500'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
            }`}
        >
          {opt.label}
        </button>
      ))}
    </div>

    {/* Standalone sub-options */}
    {data.type === 'Standalone' && (
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <RadioButtonGroup
          options={STANDALONE_SUB_OPTIONS}
          value={data.subtype || ''}
          onChange={(val) => onSubtypeChange(val as StandaloneSubtype)}
        />
        {data.subtype && (
          <DateRange
            from={data.from}
            to={data.to}
            onFromChange={(v) => onDateRangeChange(v, data.to)}
            onToChange={(v) => onDateRangeChange(data.from, v)}
          />
        )}
      </div>
    )}

    {/* Consolidated date range */}
    {data.type === 'Consolidated' && (
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <DateRange
          from={data.from}
          to={data.to}
          onFromChange={(v) => onDateRangeChange(v, data.to)}
          onToChange={(v) => onDateRangeChange(data.from, v)}
        />
      </div>
    )}

    {/* Cumulative date range */}
    {data.type === 'Cumulative' && (
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <DateRange
          from={data.from}
          to={data.to}
          onFromChange={(v) => onDateRangeChange(v, data.to)}
          onToChange={(v) => onDateRangeChange(data.from, v)}
        />
      </div>
    )}
  </SectionCard>
);