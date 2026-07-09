// Path: src/components/ui/ActionButtons.tsx
// ============================================================

import React from 'react';

interface ActionButtonsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  onSave?: () => void;
  showEdit?: boolean;
  showDelete?: boolean;
  showSave?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onEdit,
  onDelete,
  onSave,
  showEdit = true,
  showDelete = true,
  showSave = true,
}) => (
  <div className="flex gap-2 mt-4">
    {showEdit && (
      <button
        type="button"
        onClick={onEdit}
        className="px-4 py-1.5 text-sm font-medium bg-white text-gray-700 
          border border-gray-300 rounded hover:bg-gray-50 transition-colors"
      >
        Edit
      </button>
    )}
    {showDelete && (
      <button
        type="button"
        onClick={onDelete}
        className="px-4 py-1.5 text-sm font-medium bg-white text-red-600
          border border-red-300 rounded hover:bg-red-50 transition-colors"
      >
        Delete
      </button>
    )}
    {showSave && (
      <button
        type="button"
        onClick={onSave}
        className="px-4 py-1.5 text-sm font-medium bg-green-500 text-white
          rounded hover:bg-green-600 transition-colors"
      >
        Save
      </button>
    )}
  </div>
);