// Path: src/pages/GLLedger/sections/Toolbar.tsx
// ============================================================

import React, { useRef, useState, useEffect } from 'react'

type Head5Filter = 'Balance Sheet' | 'Profit & Loss' | ''

interface Props {
  onImport: (file: File) => void
  onExport: () => void
  onEdit: () => void
  onDelete: () => void
  onSave: () => void
  onDeleteAll: () => void
  onApply: () => void
  applyDisabled: boolean
  head5Filter: Head5Filter
  onHead5Filter: (value: Head5Filter) => void
}

export const Toolbar: React.FC<Props> = ({
  onImport, onExport, onEdit, onDelete, onSave, onDeleteAll, onApply, applyDisabled,
  head5Filter, onHead5Filter
}) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filterLabel = head5Filter || 'Filter'
  const isActive = head5Filter !== ''

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {/* Top row */}
      <div className="flex gap-2 flex-wrap w-full items-center">
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = '' }}
        />
        <button onClick={() => fileRef.current?.click()} className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
          📤 Import CSV
        </button>
        <button onClick={onExport} className="px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600">
          📥 Export CSV
        </button>

        {/* ── Head-5 Filter Dropdown ── */}
        <div ref={filterRef} className="relative">
          <button
            onClick={() => setFilterOpen(o => !o)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded border font-medium transition-colors ${
              isActive
                ? 'bg-purple-600 text-white border-purple-700 hover:bg-purple-700'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <span>🔽</span>
            <span>{filterLabel}</span>
            {isActive && (
              <span className="ml-1 bg-white text-purple-700 text-xs font-bold px-1.5 py-0.5 rounded-full">
                ✓
              </span>
            )}
          </button>

          {filterOpen && (
            <div className="absolute z-50 top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg min-w-[180px] overflow-hidden">
              {/* Balance Sheet option */}
              <div
                onClick={() => { onHead5Filter('Balance Sheet'); setFilterOpen(false) }}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                  head5Filter === 'Balance Sheet'
                    ? 'bg-purple-50 text-purple-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>🏦</span>
                <span>Balance Sheet</span>
                {head5Filter === 'Balance Sheet' && <span className="ml-auto text-purple-600">✓</span>}
              </div>

              {/* Profit & Loss option */}
              <div
                onClick={() => { onHead5Filter('Profit & Loss'); setFilterOpen(false) }}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm cursor-pointer transition-colors border-t border-gray-100 ${
                  head5Filter === 'Profit & Loss'
                    ? 'bg-purple-50 text-purple-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>📊</span>
                <span>Profit &amp; Loss</span>
                {head5Filter === 'Profit & Loss' && <span className="ml-auto text-purple-600">✓</span>}
              </div>

              {/* Clear filter */}
              {isActive && (
                <div
                  onClick={() => { onHead5Filter(''); setFilterOpen(false) }}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm cursor-pointer text-red-500 hover:bg-red-50 border-t border-gray-200 transition-colors"
                >
                  <span>✖</span>
                  <span>Clear Filter</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom action row */}
      <div className="flex gap-2 flex-wrap w-full border-t pt-2 mt-1">
        <button onClick={onEdit} className="px-3 py-1.5 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600">
          ✏️ Edit
        </button>
        <button onClick={onDelete} className="px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600">
          🗑️ Delete
        </button>
        <button onClick={onSave} className="px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700">
          💾 Save
        </button>
        <button disabled={applyDisabled} onClick={onApply} className={`px-3 py-1.5 text-sm rounded text-white ${applyDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
          ✅ Apply to Selected
        </button>
        <button onClick={onDeleteAll} className="px-3 py-1.5 text-sm bg-red-700 text-white rounded hover:bg-red-800">
          🗑️ Delete All
        </button>
      </div>
    </div>
  )
}