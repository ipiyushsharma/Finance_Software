import React, { useEffect, useRef, useState } from 'react'
import { COST_GROUP_HIERARCHY } from '../../../data/hierarchies'

interface Props {
  activeId: string | null
  activeCostGroup: string
  onCostGroupSelect: (id: string, value: string) => void
  onSubCostGroupSelect: (id: string, value: string) => void
}

type DropdownType = 'costGroup' | 'subCostGroup' | null

export const CostGroupDropdownHeader: React.FC<Props> = ({
  activeId,
  activeCostGroup,
  onCostGroupSelect,
  onSubCostGroupSelect,
}) => {
  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null)
  const [customInput, setCustomInput] = useState<{ type: DropdownType; value: string } | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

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
    if (!activeId) {
      alert('Please select a row first.')
      return
    }
    setOpenDropdown((prev) => (prev === type ? null : type))
    setCustomInput(null)
  }

  const handleCGSelect = (value: string) => {
    if (!activeId) return
    onCostGroupSelect(activeId, value)
    setOpenDropdown(null)
  }

  const handleSubCGSelect = (value: string) => {
    if (!activeId) return
    onSubCostGroupSelect(activeId, value)
    setOpenDropdown(null)
  }

  const handleCustomSave = (type: DropdownType) => {
    if (!activeId || !customInput) return
    const value = customInput.value.trim()
    if (!value) return

    if (type === 'costGroup') {
      onCostGroupSelect(activeId, value)
    } else if (type === 'subCostGroup') {
      onSubCostGroupSelect(activeId, value)
    }

    setCustomInput(null)
    setOpenDropdown(null)
  }

  const btnCls = (disabled: boolean) =>
    `ml-1 px-2 py-0.5 text-xs rounded font-semibold transition-colors ${
      disabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-700 text-white hover:bg-blue-900 cursor-pointer'
    }`
  const subCostGroupOptions =
    activeCostGroup === 'Utilities consumed' ? COST_GROUP_HIERARCHY['Utilities consumed'] || [] : []

  return (
    <div ref={dropdownRef} className="contents">
      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Cost Group</span>
          <button disabled={!activeId} onClick={() => toggle('costGroup')} className={btnCls(!activeId)}>
            ▾
          </button>
        </div>
        {openDropdown === 'costGroup' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'costGroup' ? (
              <div className="p-2 flex gap-1">
                <input
                  autoFocus
                  value={customInput.value}
                  onChange={(e) => setCustomInput({ type: 'costGroup', value: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && handleCustomSave('costGroup')}
                  className="flex-1 border rounded px-2 py-1 text-xs"
                  placeholder="Enter value"
                />
                <button onClick={() => handleCustomSave('costGroup')} className="px-2 py-1 bg-blue-500 text-white rounded text-xs">
                  ✓
                </button>
              </div>
            ) : (
              <>
                {Object.keys(COST_GROUP_HIERARCHY).map((cg, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleCGSelect(cg)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700"
                  >
                    {cg}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div
                  onClick={() => setCustomInput({ type: 'costGroup', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold"
                >
                  + Other
                </div>
              </>
            )}
          </div>
        )}
      </th>

      <th className="relative border border-gray-200 px-2 py-2 text-blue-600 font-semibold text-xs">
        <div className="flex items-center gap-1">
          <span>Sub Cost Group</span>
          <button disabled={!activeId} onClick={() => toggle('subCostGroup')} className={btnCls(!activeId)}>
            ▾
          </button>
        </div>
        {openDropdown === 'subCostGroup' && (
          <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl mt-1 max-h-64 overflow-y-auto min-w-64 text-left">
            {customInput?.type === 'subCostGroup' ? (
              <div className="p-2 flex gap-1">
                <input
                  autoFocus
                  value={customInput.value}
                  onChange={(e) => setCustomInput({ type: 'subCostGroup', value: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && handleCustomSave('subCostGroup')}
                  className="flex-1 border rounded px-2 py-1 text-xs"
                  placeholder="Enter value"
                />
                <button
                  onClick={() => handleCustomSave('subCostGroup')}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs"
                >
                  ✓
                </button>
              </div>
            ) : (
              <>
                {subCostGroupOptions.map((opt, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSubCGSelect(opt)}
                    className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-gray-700"
                  >
                    {opt}
                  </div>
                ))}
                <div className="border-t my-1" />
                <div
                  onClick={() => setCustomInput({ type: 'subCostGroup', value: '' })}
                  className="px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer text-blue-600 font-semibold"
                >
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
