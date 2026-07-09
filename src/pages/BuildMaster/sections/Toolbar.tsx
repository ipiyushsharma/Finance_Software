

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
        <button onClick={onAddItem} className="px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600 font-medium">
          ➕ Add Row
        </button>

        {onRepeatItems && (
          <button
            onClick={handleRepeatItems}
            disabled={selectedCount === 0}
            className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🔁 Repeat ({selectedCount})
          </button>
        )}

        {onImport && (
          <>
            <input ref={fileRef} type="file" accept=".csv,.xlsx" className="hidden" onChange={handleFileChange} />
            <button onClick={() => fileRef.current?.click()} className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 font-medium">
              📥 Import CSV/Excel
            </button>
          </>
        )}

        <button
          onClick={() => {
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
          className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 font-medium"
        >
          📄 Download Template CSV
        </button>

        <button
          onClick={onToggleEdit}
          className={`px-3 py-1.5 text-sm rounded font-medium text-white ${editMode ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-500 hover:bg-blue-600'}`}
        >
          {editMode ? '✓ Editing' : '✏️ Edit'}
        </button>

        <button onClick={selectAll} className="px-3 py-1.5 text-sm bg-purple-500 text-white rounded hover:bg-purple-600 font-medium">
          ☑️ Select All
        </button>
        <button onClick={deselectAll} className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 font-medium">
          ☐ Deselect All
        </button>

        {selectedCount > 0 && (
          <>
            <button onClick={onDeleteSelected} className="px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 font-medium">
              🗑️ Delete ({selectedCount})
            </button>
            {onDeleteSelectedFromDB && (
              <button onClick={handleDeleteSelectedFromDB} className="px-3 py-1.5 text-sm bg-red-700 text-white rounded hover:bg-red-800 font-medium">
                🗑️ Delete from DB ({selectedCount})
              </button>
            )}
          </>
        )}

        {onDeleteAll && (
          <button
            onClick={() => {
              if (confirm('⚠️ Are you sure you want to DELETE ALL Item Master data from the database? This action cannot be undone!')) {
                handleDeleteAll()
              }
            }}
            className="px-3 py-1.5 text-sm bg-red-800 text-white rounded hover:bg-red-900 font-medium"
          >
            🗑️ Delete ALL Data
          </button>
        )}

        <button
          onClick={onSave}
          disabled={itemCount === 0}
          className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          💾 Save
        </button>

        <button
          onClick={() => {
            if (!items || items.length === 0) {
              alert('⚠️ No data to export')
              return
            }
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
          className="px-3 py-1.5 text-sm bg-orange-600 text-white rounded hover:bg-orange-700 font-medium font-inter"
        >
          📤 Export Table Data
        </button>

        <button onClick={() => setShowAddColumn(!showAddColumn)} className="px-3 py-1.5 text-sm bg-teal-500 text-white rounded hover:bg-teal-600 font-medium">
          ➕ Add Column
        </button>
      </div>

      {showAddColumn && (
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

