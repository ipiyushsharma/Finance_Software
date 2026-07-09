
import React from 'react'

interface BuildItem {
  id: number
  fg_item_code: string
  fg_desc: string
  rm_component_item_code: string
  rm_component_desc: string
  bom_level: string
  parent_assembly_code: string
  item_uom: string
  gross_std_qty_required: string
  scrap_percent_qty: string
  net_std_qty_required: string
  item_unit_rate_price: string
  total_item_cost: string
  effective_from: string
  effective_to: string
  supplier_code: string
  customer_code: string
  remarks: string
  [key: string]: any
}

interface Props {
  items: BuildItem[]
  editMode: boolean
  selectedItems: Set<number>
  toggleSelection: (id: number) => void
  onEditItem: (item: BuildItem) => void
  currentPage: number
  totalPages: number
  setCurrentPage: (page: number) => void
  ROWS_PER_PAGE: number
  customColumns: string[]
}

const COLUMNS = [
  { key: 'fg_item_code', label: 'FG Item Code' },
  { key: 'fg_desc', label: 'FG Desc' },
  { key: 'rm_component_item_code', label: 'RM/Component Item Code' },
  { key: 'rm_component_desc', label: 'RM/Component Desc' },
  { key: 'bom_level', label: 'BOM Level' },
  { key: 'parent_assembly_code', label: 'Parent Assembly Code' },
  { key: 'item_uom', label: 'Item UOM' },
  { key: 'gross_std_qty_required', label: 'Gross Std Qty Required' },
  { key: 'scrap_percent_qty', label: 'Scrap Percent/Qty' },
  { key: 'net_std_qty_required', label: 'Net Std Qty Required' },
  { key: 'item_unit_rate_price', label: 'Item Unit Rate/Price' },
  { key: 'total_item_cost', label: 'Total Item Cost' },
  { key: 'effective_from', label: 'Effective From' },
  { key: 'effective_to', label: 'Effective To' },
  { key: 'supplier_code', label: 'Supplier Code' },
  { key: 'customer_code', label: 'Customer Code' },
  { key: 'remarks', label: 'Remarks' },
]

export const BuildTable: React.FC<Props> = ({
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
  const totalPagesCalc = Math.max(1, Math.ceil(items.length / ROWS_PER_PAGE))
  const pageData = items.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const headers = [
    { key: 'checkbox', label: '✓' },
    { key: 'sno', label: 'BOM ID' },
    ...COLUMNS,
    ...customColumns.map((col, idx) => ({ key: `custom_${idx}`, label: col })),
    { key: 'actions', label: 'Actions' },
  ]

  return (
    <div>
      <div className="overflow-auto border border-gray-200 rounded-lg" style={{ maxHeight: '70vh' }}>
        <table className="w-full border-collapse min-w-max">
          <thead className="bg-teal-600 text-white sticky top-0 z-10">
            <tr>
              {headers.map((col, idx) => (
                <th key={idx} className="px-3 py-3 text-left text-xs font-semibold border-r border-teal-500 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-6 py-8 text-center text-gray-500">
                  No items found. Click "Add Row" to add.
                </td>
              </tr>
            ) : (
              pageData.map((item, index) => (
                <tr
                  key={item.id}
                  className={`hover:bg-teal-50 transition-colors ${selectedItems.has(item.id) ? 'bg-teal-100' : ''}`}
                >
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelection(item.id)}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                  </td>
                  <td className="px-3 py-2 text-gray-600 font-medium text-sm">{(currentPage - 1) * ROWS_PER_PAGE + index + 1}</td>
                  {COLUMNS.map(col => (
                    <td key={col.key} className="px-3 py-2">
                      <span className="text-sm text-gray-800">{item[col.key] || '-'}</span>
                    </td>
                  ))}
                  {customColumns.map((_, idx) => (
                    <td key={`custom_${idx}`} className="px-3 py-2">
                      <span className="text-sm text-gray-800">{item[`custom_${idx}`] || '-'}</span>
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">
                    <button onClick={() => onEditItem(item)} className="px-3 py-1 bg-teal-600 text-white rounded hover:bg-teal-700 text-xs font-medium">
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
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * ROWS_PER_PAGE + 1} to {Math.min(currentPage * ROWS_PER_PAGE, items.length)} of {items.length} items
          </div>
          <div className="flex gap-2">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50">
              ⟪
            </button>
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              ⟵
            </button>
            <span className="px-3 py-1 text-sm bg-teal-100 text-teal-800 rounded font-semibold">
              {currentPage} / {totalPagesCalc}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPagesCalc}
              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              ⟶
            </button>
            <button
              onClick={() => setCurrentPage(totalPagesCalc)}
              disabled={currentPage === totalPagesCalc}
              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              ⟫
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

