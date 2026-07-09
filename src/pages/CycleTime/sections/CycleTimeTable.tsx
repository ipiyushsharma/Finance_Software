import React from 'react'

interface CycleTimeItem {
  id: number
  routing_id: string
  fg_item_code: string
  fg_desc: string
  operation_seq: string
  operation_code: string
  operation_description: string
  operation_uom: string
  work_center_code: string
  machine_setup_time_min: string
  standard_machine_process_time_min: string
  standard_labour_time_min: string
  total_time_min: string
  labour_category: string
  quality_check: string
  effective_from: string
  effective_to: string
  remarks: string
  [key: string]: any
}

interface Props {
  items: CycleTimeItem[]
  editMode: boolean
  selectedItems: Set<number>
  toggleSelection: (id: number) => void
  onEditItem: (item: CycleTimeItem) => void
  currentPage: number
  totalPages: number
  setCurrentPage: (page: number) => void
  ROWS_PER_PAGE: number
  customColumns: string[]
}

const COLUMNS = [
  { key: 'routing_id', label: 'Routing ID' },
  { key: 'fg_item_code', label: 'FG Item Code' },
  { key: 'fg_desc', label: 'FG Desc' },
  { key: 'operation_seq', label: 'Operation Seq' },
  { key: 'operation_code', label: 'Operation Code' },
  { key: 'operation_description', label: 'Operation Description' },
  { key: 'operation_uom', label: 'Operation UOM' },
  { key: 'work_center_code', label: 'Work/Center Code Cost' },
  { key: 'machine_setup_time_min', label: 'Machine Setup Time Min' },
  { key: 'standard_machine_process_time_min', label: 'Std Machine/Process Time Min' },
  { key: 'standard_labour_time_min', label: 'Std Labour Time Min' },
  { key: 'total_time_min', label: 'Total Time Min' },
  { key: 'labour_category', label: 'Labour Category' },
  { key: 'quality_check', label: 'Quality Check (Y/N)' },
  { key: 'effective_from', label: 'Effective From' },
  { key: 'effective_to', label: 'Effective To' },
  { key: 'remarks', label: 'Remarks' },
]

export const CycleTimeTable: React.FC<Props> = ({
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
    { key: 'sno', label: '#' },
    ...COLUMNS,
    ...customColumns.map((col, idx) => ({ key: `custom_${idx}`, label: col })),
    { key: 'actions', label: 'Actions' },
  ]

  return (
    <div>
      <div className="overflow-auto border border-gray-200 rounded-lg" style={{ maxHeight: '70vh' }}>
        <table className="w-full border-collapse min-w-max">
          <thead className="bg-violet-600 text-white sticky top-0 z-10">
            <tr>
              {headers.map((col, idx) => (
                <th key={idx} className="px-3 py-3 text-left text-xs font-semibold border-r border-violet-500 whitespace-nowrap">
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
                  className={`hover:bg-violet-50 transition-colors ${selectedItems.has(item.id) ? 'bg-violet-100' : ''}`}
                >
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelection(item.id)}
                      className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500"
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
                    <button onClick={() => onEditItem(item)} className="px-3 py-1 bg-violet-600 text-white rounded hover:bg-violet-700 text-xs font-medium">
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
            <span className="px-3 py-1 text-sm bg-violet-100 text-violet-800 rounded font-semibold">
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

