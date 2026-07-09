// Path: src/pages/SecondaryCalculation/sections/SelectedParentCard.tsx
// ============================================================

import React from 'react'

interface SelectedParent {
  base: string
  code: string
  name: string
  head: string
  amount: number
}

interface SelectedParentCardProps {
  parent: SelectedParent | null
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

export const SelectedParentCard: React.FC<SelectedParentCardProps> = ({ parent }) => {
  if (!parent) return null

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
      <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-4">
        Selected Allocation Base
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Allocation Base', value: parent.base },
          { label: 'Cost Center Code', value: parent.code },
          { label: 'Cost Center Name', value: parent.name },
          { label: 'Head', value: parent.head },
          { label: 'Amount', value: formatCurrency(parent.amount) },
        ].map(item => (
          <div key={item.label} className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{item.label}</span>
            <span className="text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded px-3 py-2">
              {item.value || '-'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}