// Path: src/components/ui/SelectInput.tsx
// ============================================================

import React from 'react';

interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { label: string; value: string }[];
  className?: string;
}

export const SelectInput: React.FC<SelectInputProps> = ({ options, className = '', ...props }) => (
  <select
    {...props}
    className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-md
      focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent
      transition-all duration-150 bg-white ${className}`}
  >
    {options.map((opt) => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);