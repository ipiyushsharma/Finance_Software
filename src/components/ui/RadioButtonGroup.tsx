// Path: src/components/ui/RadioButtonGroup.tsx
// ============================================================

import React from 'react';

interface Option {
  label: string;
  value: string;
}

interface RadioButtonGroupProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const RadioButtonGroup: React.FC<RadioButtonGroupProps> = ({
  options,
  value,
  onChange,
  className = '',
}) => (
  <div className={`flex gap-2 flex-wrap ${className}`}>
    {options.map((opt) => (
      <button
        key={opt.value}
        type="button"
        onClick={() => onChange(opt.value)}
        className={`px-5 py-1.5 rounded text-sm font-medium border transition-all
          ${value === opt.value
            ? 'bg-green-500 text-white border-green-500'
            : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
          }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);