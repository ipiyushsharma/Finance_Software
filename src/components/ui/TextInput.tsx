// Path: src/components/ui/TextInput.tsx
// ============================================================

import React from 'react';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

export const TextInput: React.FC<TextInputProps> = ({ className = '', ...props }) => (
  <input
    {...props}
    className={`w-full px-3 py-2 text-sm border border-gray-300 rounded
      focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400
      bg-white ${className}`}
  />
);