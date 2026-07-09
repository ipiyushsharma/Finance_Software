// Path: src/components/ui/SectionCard.tsx
// ============================================================

import React from 'react';

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, children, action }) => (
  <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-base font-semibold text-blue-600">{title}</h2>
        <div className="h-0.5 bg-blue-500 mt-1 w-full" />
      </div>
      {action && <div>{action}</div>}
    </div>
    {children}
  </div>
);