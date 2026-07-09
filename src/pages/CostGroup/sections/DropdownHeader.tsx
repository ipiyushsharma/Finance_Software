// Path: src/pages/CostGroup/sections/DropdownHeader.tsx
// Header mein dropdown buttons with hierarchy

import React, { useState, useEffect, useRef } from 'react'
import { HEADING_HIERARCHY, COST_GROUP_HIERARCHY } from '../../../data/hierarchies'

interface Props {
  activeId: string | null
  activeCostGroup: string
  onHead1Select: (id: string, value: string, head1Key: string, head2Key: string) => void
  onHead2Select: (id: string, value: string) => void
  onCostGroupSelect: (id: string, value: string) => void
  onSubCostGroupSelect: (id: string, value: string) => void
}

type DropdownType = 'head1' | 'head2' | 'costGroup' | 'subCostGroup' | null

export const DropdownHeader: React.FC<Props> = ({
  activeId, activeCostGroup, onHead1Select, onHead2Select, onCostGroupSelect, onSubCostGroupSelect,
}) => {
  const [openDropdown,   setOpenDropdown]   = useState<DropdownType>(null)
  const [head2Options,   setHead2Options]   = useState<string[]>([])
  const [customInput,    setCustomInput]    = useState<{ type: DropdownType; value: string } | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (type: DropdownType) => {
    if (!activeId) { alert('Please select a row first.'); return }
    setOpenDropdown(prev => prev === type ? null : type)
    setCustomInput(null)
  }

  // ── Head 1 — all Head3 options ────────────────────────────
  const head1Options: { h1: string; h2: string; h3: string }[] = []
  Object.entries(HEADING_HIERARCHY).forEach(([h1, h2map]) => {
    Object.entries(h2map).forEach(([h2, h3map]) => {
      Object.keys(h3map).forEach(h3 => { head1Options.push({ h1, h2, h3 }) })
    })
  })

  const handleHead1Select = (item: { h1: string; h2: string; h3: string }) => {
    if (!activeId) return
    const h4Options = HEADING_HIERARCHY[item.h1][item.h2][item.h3] || []
    setHead2Options(h4Options)
    onHead1Select(activeId, item.h3, item.h1, item.h2)
    setOpenDropdown(null)
  }

  const handleHead2Select = (val: string) => {
    if (!activeId) return
    onHead2Select(activeId, val)
    setOpenDropdown(null)
  }

  const handleCGSelect = (val: string) => {
    if (!activeId) return
    onCostGroupSelect(activeId, val)
    setOpenDropdown(null)
  }

  const handleSubCGSelect = (val: string) => {
    if (!activeId) return
    onSubCostGroupSelect(activeId, val)
    setOpenDropdown(null)
  }

  const handleCustomSave = (type: DropdownType) => {
    if (!activeId || !customInput) return
    const val = customInput.value.trim()
    if (!val) return
    if (type === 'head1') {
        setHead2Options([])
      onHead1Select(activeId, val, '', '')
    } else if (type === 'head2') {
      onHead2Select(activeId, val)
    } else if (type === 'costGroup') {
      onCostGroupSelect(activeId, val)
    } else if (type === 'subCostGroup') {
      onSubCostGroupSelect(activeId, val)
    }
    setCustomInput(null)
    setOpenDropdown(null)
  }

  const btnCls = (disabled: boolean) =>
    `ml-1 px-2 py-0.5 text-xs rounded font-semibold transition-colors
    ${disabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-700 text-white hover:bg-blue-900 cursor-pointer'}`
  const subCostGroupOptions =
    activeCostGroup === 'Utilities consumed' ? COST_GROUP_HIERARCHY['Utilities consumed'] || [] : []

  return (
    <div ref={dropdownRef} className="contents">
      {/* Head 1 header */}
      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Head 1</span>
          <button disabled={!activeId} onClick={() => toggle('head1')}
            className={btnCls(!activeId)}>▾</button>
        </div>
        {openDropdown === 'head1' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl
            mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'head1' ? (
              <div className="p-2 flex gap-1">
                <input autoFocus value={customInput.value}
                  onChange={e => setCustomInput({ type: 'head1', value: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && handleCustomSave('head1')}
                  className="flex-1 border rounded px-2 py-1 text-xs" placeholder="Enter value" />
                <button onClick={() => handleCustomSave('head1')}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs">✓</button>
              </div>
            ) : (
              <>
                {head1Options.map((item, i) => (
                  <div key={i} onClick={() => handleHead1Select(item)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700">
                    {item.h3}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div onClick={() => setCustomInput({ type: 'head1', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold">
                  + Other
                </div>
              </>
            )}
          </div>
        )}
      </th>

      {/* Head 2 header */}
      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Head 2</span>
          <button disabled={!activeId} onClick={() => toggle('head2')}
            className={btnCls(!activeId)}>▾</button>
        </div>
        {openDropdown === 'head2' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl
            mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'head2' ? (
              <div className="p-2 flex gap-1">
                <input autoFocus value={customInput.value}
                  onChange={e => setCustomInput({ type: 'head2', value: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && handleCustomSave('head2')}
                  className="flex-1 border rounded px-2 py-1 text-xs" placeholder="Enter value" />
                <button onClick={() => handleCustomSave('head2')}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs">✓</button>
              </div>
            ) : (
              <>
                {head2Options.map((opt, i) => (
                  <div key={i} onClick={() => handleHead2Select(opt)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700">
                    {opt}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div onClick={() => setCustomInput({ type: 'head2', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold">
                  + Other
                </div>
              </>
            )}
          </div>
        )}
      </th>

      {/* Cost Group header */}
      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Cost Group</span>
          <button disabled={!activeId} onClick={() => toggle('costGroup')}
            className={btnCls(!activeId)}>▾</button>
        </div>
        {openDropdown === 'costGroup' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl
            mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'costGroup' ? (
              <div className="p-2 flex gap-1">
                <input autoFocus value={customInput.value}
                  onChange={e => setCustomInput({ type: 'costGroup', value: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && handleCustomSave('costGroup')}
                  className="flex-1 border rounded px-2 py-1 text-xs" placeholder="Enter value" />
                <button onClick={() => handleCustomSave('costGroup')}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs">✓</button>
              </div>
            ) : (
              <>
                {Object.keys(COST_GROUP_HIERARCHY).map((cg, i) => (
                  <div key={i} onClick={() => handleCGSelect(cg)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700">
                    {cg}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div onClick={() => setCustomInput({ type: 'costGroup', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold">
                  + Other
                </div>
              </>
            )}
          </div>
        )}
      </th>

      {/* Sub Cost Group header */}
      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Sub Cost Group</span>
          <button disabled={!activeId} onClick={() => toggle('subCostGroup')}
            className={btnCls(!activeId)}>▾</button>
        </div>
        {openDropdown === 'subCostGroup' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl
            mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'subCostGroup' ? (
              <div className="p-2 flex gap-1">
                <input autoFocus value={customInput.value}
                  onChange={e => setCustomInput({ type: 'subCostGroup', value: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && handleCustomSave('subCostGroup')}
                  className="flex-1 border rounded px-2 py-1 text-xs" placeholder="Enter value" />
                <button onClick={() => handleCustomSave('subCostGroup')}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs">✓</button>
              </div>
            ) : (
              <>
                {subCostGroupOptions.map((opt, i) => (
                  <div key={i} onClick={() => handleSubCGSelect(opt)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700">
                    {opt}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div onClick={() => setCustomInput({ type: 'subCostGroup', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold">
                  + Other
                </div>
              </>
            )}
          </div>
        )}
      </th>
    </div>
  )
}