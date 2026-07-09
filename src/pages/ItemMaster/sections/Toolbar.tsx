

import React, { useState, useRef } from 'react'

interface Props {
  onAddItem: () => void
  onRepeatItems?: () => void
  onDeleteSelected: () => void
  onDeleteSelectedFromDB?: () => void
  onDeleteAll?: () => void
  onSave: () => void
  onToggleEdit: () => void
  onImport?: (file: File) => void
  lockActions?: boolean
  lockMessage?: string
  editMode: boolean
  selectedCount: number
  selectAll: () => void
  deselectAll: () => void
  onAddColumn: (name: string) => void
  onRemoveColumn: (index: number) => void
  customColumns: string[]
  itemCount?: number
  items?: any[]
}

export const Toolbar: React.FC<Props> = ({
  onAddItem,
  onRepeatItems,
  onDeleteSelected,
  onDeleteSelectedFromDB,
  onDeleteAll,
  onSave,
  onToggleEdit,
  onImport,
  editMode,
  lockActions = false,
  lockMessage,
  selectedCount,
  selectAll,
  deselectAll,
  onAddColumn,
  onRemoveColumn,
  customColumns,
  itemCount = 0,
  items,
}) => {
  const handleRepeatItems = onRepeatItems || (() => {})
  const handleDeleteSelectedFromDB = onDeleteSelectedFromDB || (() => {})
  const handleDeleteAll = onDeleteAll || (() => {})
  const handleImport = onImport || (() => {})
  const fileRef = useRef<HTMLInputElement>(null)
  const [showAddColumn, setShowAddColumn] = useState(false)
  const [newColumnName, setNewColumnName] = useState('')
  const locked = lockActions
  const warnLocked = () => alert(lockMessage || '⚠️ Please select Plant Location and Financial Reporting first')

  const handleAddColumn = () => {
    if (newColumnName.trim()) {
      onAddColumn(newColumnName.trim())
      setNewColumnName('')
      setShowAddColumn(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImport(file)
      e.target.value = ''
    }
  }

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <div className="flex gap-2 flex-wrap w-full">
        <button
          onClick={() => (locked ? warnLocked() : onAddItem())}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ➕ Add Row
        </button>

        {onRepeatItems && (
          <button
            onClick={() => (locked ? warnLocked() : handleRepeatItems())}
            disabled={locked || selectedCount === 0}
            className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🔁 Repeat ({selectedCount})
          </button>
        )}

        {onImport && (
          <>
            <input ref={fileRef} type="file" accept=".csv,.xlsx" className="hidden" onChange={handleFileChange} />
            <button
              onClick={() => (locked ? warnLocked() : fileRef.current?.click())}
              disabled={locked}
              className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📥 Import CSV/Excel
            </button>
          </>
        )}

        <button
          onClick={() => {
            if (locked) return warnLocked()
            const headers = [
              'Item Code',
              'Item Description',
              'Item Type',
              'Sub Category',
              'HSN/SAC',
              'Make/Buy',
              'Base UOM',
              'Purchase UOM',
              'Inventory UOM',
              'Conversion Factor',
              'Date',
              'Vendor Code',
              'Vendor Name',
              'Customer Code',
              'Customer Name',
              'Reorder Level',
              'Reorder Qty',
            ]
            const sampleData = [
              'ITM-001',
              'Sample Item Description',
              'RM',
              'Raw Material',
              '7214',
              'Buy',
              'Kg',
              'Kg',
              'Kg',
              '1.0',
              '2024-04-16',
              'V-001',
              'Sample Vendor',
              'C-001',
              'Sample Customer',
              '100',
              '500',
            ]
            const csvContent = headers.join(',') + '\n' + sampleData.join(',')
            const blob = new Blob([csvContent], { type: 'text/csv' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'item-master-template.csv'
            a.click()
            URL.revokeObjectURL(url)
          }}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          📄 Download Template CSV
        </button>

        <button
          onClick={() => (locked ? warnLocked() : onToggleEdit())}
          disabled={locked}
          className={`px-3 py-1.5 text-sm rounded font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed ${
            editMode ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {editMode ? '✓ Editing' : '✏️ Edit'}
        </button>

        <button
          onClick={() => (locked ? warnLocked() : selectAll())}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-purple-500 text-white rounded hover:bg-purple-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ☑️ Select All
        </button>

        <button
          onClick={() => (locked ? warnLocked() : deselectAll())}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ☐ Deselect All
        </button>

        {selectedCount > 0 && (
          <>
            <button
              onClick={() => (locked ? warnLocked() : onDeleteSelected())}
              disabled={locked}
              className="px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🗑️ Delete ({selectedCount})
            </button>
            {onDeleteSelectedFromDB && (
              <button
                onClick={() => (locked ? warnLocked() : handleDeleteSelectedFromDB())}
                disabled={locked}
                className="px-3 py-1.5 text-sm bg-red-700 text-white rounded hover:bg-red-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🗑️ Delete from DB ({selectedCount})
              </button>
            )}
          </>
        )}

        {onDeleteAll && (
          <button
            onClick={() => {
              if (locked) return warnLocked()
              if (confirm('⚠️ Are you sure you want to DELETE ALL Item Master data from the database? This action cannot be undone!')) {
                handleDeleteAll()
              }
            }}
            disabled={locked}
            className="px-3 py-1.5 text-sm bg-red-800 text-white rounded hover:bg-red-900 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🗑️ Delete ALL Data
          </button>
        )}

        <button
          onClick={() => (locked ? warnLocked() : onSave())}
          disabled={locked || itemCount === 0}
          className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          💾 Save
        </button>

        <button
          onClick={() => {
            if (locked) return warnLocked()
            if (!items || items.length === 0) return alert('⚠️ No data to export')

            const headers = [
              'Item Code',
              'Item Description',
              'Item Type',
              'Sub Category',
              'HSN/SAC',
              'Make/Buy',
              'Base UOM',
              'Purchase UOM',
              'Inventory UOM',
              'Conversion Factor',
              'Date',
              'Vendor Code',
              'Vendor Name',
              'Customer Code',
              'Customer Name',
              'Reorder Level',
              'Reorder Qty',
            ]

            const rows = items.map(item =>
              [
                `"${item.item_code || ''}"`,
                `"${item.item_description || ''}"`,
                `"${item.item_type || ''}"`,
                `"${item.item_sub_category || ''}"`,
                `"${item.hsn_sac_code || ''}"`,
                `"${item.make_or_buy || ''}"`,
                `"${item.base_uom || ''}"`,
                `"${item.purchase_uom || ''}"`,
                `"${item.inventory_uom || ''}"`,
                `"${item.conversion_factor || ''}"`,
                `"${item.date || ''}"`,
                `"${item.vendor_code || ''}"`,
                `"${item.vendor_name || ''}"`,
                `"${item.customer_code || ''}"`,
                `"${item.customer_name || ''}"`,
                `"${item.reorder_level || ''}"`,
                `"${item.reorder_qty || ''}"`,
              ].join(',')
            )

            const csvContent = headers.join(',') + '\n' + rows.join('\n')
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `item-master-export-${new Date().toISOString().split('T')[0]}.csv`
            a.click()
            URL.revokeObjectURL(url)
          }}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-orange-600 text-white rounded hover:bg-orange-700 font-medium font-inter disabled:opacity-50 disabled:cursor-not-allowed"
        >
          📤 Export Table Data
        </button>

        <button
          onClick={() => (locked ? warnLocked() : setShowAddColumn(!showAddColumn))}
          disabled={locked}
          className="px-3 py-1.5 text-sm bg-teal-500 text-white rounded hover:bg-teal-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ➕ Add Column
        </button>
      </div>

      {showAddColumn && !locked && (
        <div className="flex gap-2 items-center w-full bg-teal-50 p-3 rounded border border-teal-200">
          <label className="text-sm font-medium text-teal-700">Column Name:</label>
          <input
            type="text"
            value={newColumnName}
            onChange={e => setNewColumnName(e.target.value)}
            placeholder="e.g., Remarks, Notes"
            className="px-3 py-1.5 text-sm border rounded flex-1 max-w-xs"
            onKeyDown={e => e.key === 'Enter' && handleAddColumn()}
          />
          <button onClick={handleAddColumn} className="px-3 py-1.5 text-sm bg-teal-600 text-white rounded hover:bg-teal-700">
            ✅ Add
          </button>
          <button onClick={() => setShowAddColumn(false)} className="px-3 py-1.5 text-sm bg-gray-400 text-white rounded hover:bg-gray-500">
            ❌ Cancel
          </button>
        </div>
      )}

      {customColumns.length > 0 && (
        <div className="flex gap-2 flex-wrap w-full border-t pt-2 mt-1">
          <span className="text-xs text-gray-500 font-medium self-center">Custom Columns:</span>
          {customColumns.map((col, idx) => (
            <div key={idx} className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
              <span className="text-xs text-gray-700">{col}</span>
              <button onClick={() => onRemoveColumn(idx)} className="text-red-500 hover:text-red-700 text-xs">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

