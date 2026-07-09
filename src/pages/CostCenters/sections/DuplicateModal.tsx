// Path: src/pages/CostCenters/sections/DuplicateModal.tsx
// ============================================================

import React from 'react'

interface Props {
  duplicates: string[]
  onClose: () => void
}

export const DuplicateModal: React.FC<Props> = ({ duplicates, onClose }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full mx-4">
      <h3 className="text-lg font-bold text-red-600 mb-3">Duplicate Cost Center Codes Found</h3>
      <p className="text-sm text-gray-600 mb-4">
        The following cost center codes already exist and must be unique:
      </p>
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <p className="text-sm font-semibold text-gray-700 mb-2">Existing Codes:</p>
        {duplicates.map(code => (
          <p key={code} className="text-sm text-red-700">• {code}</p>
        ))}
      </div>
      <p className="text-xs text-gray-500 mb-6">Please use unique codes for all cost centers.</p>
      <button onClick={onClose}
        className="w-full py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600">
        Close
      </button>
    </div>
  </div>
)