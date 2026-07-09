// Path: src/components/ui/FormField.tsx
// ============================================================

import React from 'react';

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({ label, children, className = '' }) => (
  <div className={`flex items-center gap-4 mb-4 ${className}`}>
    <label className="w-48 shrink-0 text-sm text-gray-600">
      {label}
    </label>
    <div className="flex-1">{children}</div>
  </div>
);