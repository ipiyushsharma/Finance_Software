// Path: src/pages/GLLedger/sections/Pagination.tsx
// ============================================================

import React from 'react'

interface Props {
  currentPage: number
  totalPages: number
  totalRows: number
  rowsPerPage: number
  onChange: (page: number) => void
}

export const Pagination: React.FC<Props> = ({ currentPage, totalPages, totalRows, rowsPerPage, onChange }) => {
  const start = (currentPage - 1) * rowsPerPage + 1
  const end = Math.min(currentPage * rowsPerPage, totalRows)

  return (
    <div className="flex items-center gap-2 mt-3 flex-wrap">
      <span className="text-sm text-gray-600 mr-2">
        Showing {start} to {end} of {totalRows}
      </span>
      {[
        { label: 'First', page: 1, disabled: currentPage === 1 },
        { label: 'Previous', page: currentPage - 1, disabled: currentPage === 1 },
        { label: 'Next', page: currentPage + 1, disabled: currentPage === totalPages },
        { label: 'Last', page: totalPages, disabled: currentPage === totalPages },
      ].map(btn => (
        <button
          key={btn.label}
          disabled={btn.disabled}
          onClick={() => onChange(btn.page)}
          className={`px-3 py-1 text-sm rounded border transition-colors
            ${btn.disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-50 text-gray-700'}`}
        >
          {btn.label}
        </button>
      ))}
    </div>
  )
}