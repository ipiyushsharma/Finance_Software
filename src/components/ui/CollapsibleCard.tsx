// Path: src/components/ui/CollapsibleCard.tsx
// ============================================================

import React, { useState } from 'react';

interface CollapsibleCardProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const CollapsibleCard: React.FC<CollapsibleCardProps> = ({
  title,
  children,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 rounded-lg mt-3 bg-white shadow-sm">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer
          border-b border-gray-200 hover:bg-gray-50 transition-colors"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="text-sm font-semibold text-blue-600">{title}</span>
        <span className="text-gray-400 text-xs">{isOpen ? '▲' : '▼'}</span>
      </div>
      {isOpen && <div className="p-4">{children}</div>}
    </div>
  );
};