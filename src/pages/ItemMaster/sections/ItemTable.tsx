// Path: src/pages/ItemMaster/sections/ItemTable.tsx
// ============================================================

import React from 'react'

interface ItemMasterItem {
  id: number
  item_code: string
  item_description: string
  item_type: string
  item_sub_category: string
  hsn_sac_code: string
  make_or_buy: string
  base_uom: string
  purchase_uom: string
  inventory_uom: string
  conversion_factor: string
  date: string
  customer_code: string
  customer_name: string
  vendor_code: string
  vendor_name: string
  reorder_level: string
  reorder_qty: string
  [key: string]: any
}

interface Props {
  items: ItemMasterItem[]
  editMode: boolean
  selectedItems: Set<number>
  toggleSelection: (id: number) => void
  onEditItem: (item: ItemMasterItem) => void
  currentPage: number
  totalPages: number
  setCurrentPage: (page: number) => void
  ROWS_PER_PAGE: number
  customColumns: string[]
}

const FIXED_COLUMNS = [
  { key: 'item_code', label: 'Inv. Item Code' },
  { key: 'item_description', label: 'Inv. Description' },
  { key: 'item_type', label: 'Inv. Type' },
  { key: 'item_sub_category', label: 'Inv. Group' },
  { key: 'hsn_sac_code', label: 'Inv. HSN/SAC' },
  { key: 'make_or_buy', label: 'Source (Make/Buy)' },
  { key: 'base_uom', label: 'Inv. Base UOM' },
  { key: 'purchase_uom', label: 'Inv. Pur. UOM' },
  { key: 'inventory_uom', label: 'Stock UOM' },
  { key: 'conversion_factor', label: 'Factor' },
  { key: 'date', label: 'Inv. Date' },
  { key: 'vendor_code', label: 'Sup. Code' },
  { key: 'vendor_name', label: 'Supplier Name' },
  { key: 'customer_code', label: 'Client Code' },
  { key: 'customer_name', label: 'Client Name' },
  { key: 'reorder_level', label: 'Stock Level' },
  { key: 'reorder_qty', label: 'Stock Qty' },
]

export const ItemTable: React.FC<Props> = ({
  items,
  editMode,
  selectedItems,
  toggleSelection,
  onEditItem,
  currentPage,
  totalPages,
  setCurrentPage,
  ROWS_PER_PAGE,
  customColumns,
}) => {
  const pageData = items.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)
  const totalPagesCalculated = Math.max(1, Math.ceil(items.length / ROWS_PER_PAGE))

  const formatDate = (dateValue: string) => {
    if (!dateValue || dateValue === '-') return '-'
    try {
      const date = new Date(dateValue)
      if (isNaN(date.getTime())) return dateValue
      return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    } catch {
      return dateValue
    }
  }

  const allHeaders = [
    { key: 'checkbox', label: '✓' },
    { key: 'sno', label: '#' },
    ...FIXED_COLUMNS,
    ...customColumns.map((col, idx) => ({ key: `custom_${idx}`, label: col })),
    { key: 'actions', label: 'Actions' },
  ]

  return (
    <div className="mt-4">
      <div className="overflow-auto border border-gray-200 rounded-lg shadow-sm" style={{ maxHeight: '72vh' }}>
        <table className="w-full border-collapse min-w-max">
          <thead className="bg-indigo-600 text-white sticky top-0 z-10">
            <tr>
              {allHeaders.map((col, idx) => (
                <th
                  key={idx}
                  className="px-3 py-3 text-left text-xs font-semibold border-r border-indigo-500 whitespace-nowrap uppercase tracking-wider"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={allHeaders.length} className="px-6 py-12 text-center text-gray-500 italic">
                  No items found. Import a file or add a row to get started.
                </td>
              </tr>
            ) : (
              pageData.map((item, index) => (
                <tr
                  key={item.id}
                  className={`hover:bg-indigo-50 transition-colors ${selectedItems.has(item.id) ? 'bg-indigo-100' : ''}`}
                >
                  <td className="px-3 py-2 text-center border-r border-gray-100">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelection(item.id)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-2 text-gray-500 text-xs border-r border-gray-100 text-center font-medium">
                    {(currentPage - 1) * ROWS_PER_PAGE + index + 1}
                  </td>
                  {FIXED_COLUMNS.map(col => (
                    <td key={col.key} className="px-3 py-2 border-r border-gray-100">
                      <span className="text-sm text-gray-700">
                        {col.key === 'date' ? formatDate(item[col.key]) : item[col.key] || '-'}
                      </span>
                    </td>
                  ))}
                  {customColumns.map((_, idx) => (
                    <td key={`custom_${idx}`} className="px-3 py-2 border-r border-gray-100">
                      <span className="text-sm text-gray-700">{item[`custom_${idx}`] || '-'}</span>
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">
                    <button onClick={() => onEditItem(item)} className="text-indigo-600 hover:text-indigo-900 font-medium text-xs transition-colors">
                      ✏️ Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {items.length > ROWS_PER_PAGE && (
        <div className="flex items-center justify-between mt-4 px-2">
          <div className="text-xs text-gray-500 font-medium font-inter">
            Showing <span className="text-gray-900">{(currentPage - 1) * ROWS_PER_PAGE + 1}</span> to{' '}
            <span className="text-gray-900">{Math.min(currentPage * ROWS_PER_PAGE, items.length)}</span> of{' '}
            <span className="text-gray-900">{items.length}</span> items
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              ⟪
            </button>
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              ⟵ Prev
            </button>
            <div className="flex items-center px-3 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded border border-indigo-100">
              Page {currentPage} of {totalPagesCalculated}
            </div>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPagesCalculated}
              className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next ⟶
            </button>
            <button
              onClick={() => setCurrentPage(totalPagesCalculated)}
              disabled={currentPage === totalPagesCalculated}
              className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              ⟫
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

