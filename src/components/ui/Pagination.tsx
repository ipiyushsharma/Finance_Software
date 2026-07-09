// Path: src/components/ui/Pagination.tsx
// ============================================================

import React from 'react'

interface Props {
  currentPage: number
  totalPages: number
  totalRows: number
  rowsPerPage: number
  onPageChange: (page: number) => void
}

export const Pagination: React.FC<Props> = ({
  currentPage, totalPages, totalRows, rowsPerPage, onPageChange,
}) => {
  if (totalPages <= 1) return null

  const start = (currentPage - 1) * rowsPerPage + 1
  const end   = Math.min(currentPage * rowsPerPage, totalRows)

  // Show max 5 page buttons around current
  const getPageNumbers = () => {
    let s = Math.max(1, currentPage - 2)
    const e = Math.min(totalPages, s + 4)
    if (e - s < 4) s = Math.max(1, e - 4)
    const pages: number[] = []
    for (let p = s; p <= e; p++) pages.push(p)
    return pages
  }

  const btnBase = 'px-3 py-1.5 text-xs rounded border transition-colors'
  const activeBtn = `${btnBase} bg-blue-600 text-white border-blue-600 font-bold scale-110 shadow`
  const normalBtn = `${btnBase} bg-white text-gray-700 border-gray-300 hover:bg-gray-50`
  const disabledBtn = `${btnBase} bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200`

  return (
    <div className="flex items-center justify-between mt-4 flex-wrap gap-2 bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
      {/* Info */}
      <div className="flex flex-col text-xs text-gray-500">
        <span>Showing <strong>{start}–{end}</strong> of <strong>{totalRows}</strong></span>
        <span>Page {currentPage} of {totalPages}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <button disabled={currentPage === 1} onClick={() => onPageChange(1)}
          className={currentPage === 1 ? disabledBtn : normalBtn}>
          First
        </button>
        <button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}
          className={currentPage === 1 ? disabledBtn : normalBtn}>
          ← Prev
        </button>

        {getPageNumbers().map(p => (
          <button key={p} onClick={() => onPageChange(p)}
            className={p === currentPage ? activeBtn : normalBtn}>
            {p}
          </button>
        ))}

        <button disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}
          className={currentPage === totalPages ? disabledBtn : normalBtn}>
          Next →
        </button>
        <button disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)}
          className={currentPage === totalPages ? disabledBtn : normalBtn}>
          Last
        </button>
      </div>
    </div>
  )
}