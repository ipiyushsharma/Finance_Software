// Path: src/pages/Utility/sections/UtilitySelector.tsx
// ============================================================

import React from 'react'
import { UTILITY_TYPES } from '../../../types/utility'
import type { UtilityType, CustomUtility } from '../../../types/utility'
import { AddUtilityModal } from './AddUtilityModal'
import type { TopInfoRow } from '../../../types/utility'

interface Props {
  selected:        UtilityType
  customUtilities: CustomUtility[]
  showAddModal:    boolean
  onSelect:        (val: UtilityType) => void
  onOpenModal:     () => void
  onCloseModal:    () => void
  onCreateUtility: (name: string, topInfoRows: TopInfoRow[]) => void
}

export const UtilitySelector: React.FC<Props> = ({
  selected, customUtilities, showAddModal,
  onSelect, onOpenModal, onCloseModal, onCreateUtility,
}) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <h2 className="text-blue-600 font-semibold text-lg border-b border-blue-600 pb-1 mb-4">
        Select Utility Type
      </h2>

      <div className="flex flex-wrap gap-3 items-center">

        {/* Fixed utility buttons */}
        {UTILITY_TYPES.map(type => (
          <button
            key={type}
            onClick={() => onSelect(type)}
            className={`px-4 py-2 rounded border text-sm font-medium transition-colors
              ${selected === type
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
          >
            {type}
          </button>
        ))}

        {/* Custom utility buttons */}
        {customUtilities.map(cu => (
          <button
            key={cu.name}
            onClick={() => onSelect(cu.name)}
            className={`px-4 py-2 rounded border text-sm font-medium transition-colors
              ${selected === cu.name
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
          >
            {cu.name}
          </button>
        ))}

        {/* Add Utility button */}
        <button
          onClick={onOpenModal}
          className="px-4 py-2 rounded border text-sm font-medium border-dashed border-blue-400 text-blue-500 hover:bg-blue-50 transition-colors"
        >
          + Add Utility
        </button>

      </div>

      {/* Modal */}
      {showAddModal && (
        <AddUtilityModal
          onCreate={onCreateUtility}
          onClose={onCloseModal}
        />
      )}
    </div>
  )
}