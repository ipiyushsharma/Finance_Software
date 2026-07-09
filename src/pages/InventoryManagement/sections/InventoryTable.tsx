import React, { useMemo, useState, useEffect } from 'react'
import { saveInventoryManagement, getInventoryManagement } from '../../../services/inventoryManagement'

type Mode = 'create' | 'import'
type KeyedValues = Record<string, string>

const PAGE_SIZE = 50

const HEADERS = [
  'SR No.',
  'Item Code',
  'Item Description',
  'Item Category/Segment',
  'Item UOM',
  'Item HSN Code',
  'Opening QTY',
  'Opening Value',
  'Purchase QTY',
  'Purchase Value',
  'Production QTY',
  'Production Value',
  'Stock Transfer in QTY',
  'Stock Transfer in Value',
  'Captive QTY',
  'Captive Value',
  'Stock Transfer Out QTY',
  'Stock Transfer Out Value',
  'Other Adjustment QTY',
  'Other Adjustment Value',
  'Sales Domestic QTY',
  'Sales Domestic Value',
  'Sales Export QTY',
  'Sales Export Value',
  'Closing QTY',
  'Closing Value',
  'Check QTY',
  'Check Value'
]

const headerToKey = (header: string): string | null => {
  const map: Record<string, string> = {
    'SR No.': 'srNo',
    'Item Code': 'item_code',
    'Item Description': 'item_description',
    'Item Category/Segment': 'item_category_segment',
    'Item UOM': 'item_uom',
    'Item HSN Code': 'item_hsn_code',
    'Opening QTY': 'opening_qty',
    'Opening Value': 'opening_value',
    'Purchase QTY': 'purchase_qty',
    'Purchase Value': 'purchase_value',
    'Puchase Value': 'purchase_value', // Support typo mapping just in case
    'Production QTY': 'production_qty',
    'Production Value': 'production_value',
    'Stock Transfer in QTY': 'stock_transfer_in_qty',
    'Stock Transfer in Value': 'stock_transfer_in_value',
    'Captive QTY': 'captive_qty',
    'Captive Value': 'captive_value',
    'Stock Transfer Out QTY': 'stock_transfer_out_qty',
    'Stock Transfer Out Value': 'stock_transfer_out_value',
    'Other Adjustment QTY': 'other_adjustment_qty',
    'Other Adjustment Value': 'other_adjustment_value',
    'Sales Domestic QTY': 'sales_domestic_qty',
    'Sales Domestic Value': 'sales_domestic_value',
    'Sales Export QTY': 'sales_export_qty',
    'Sales Export Value': 'sales_export_value',
    'Closing QTY': 'closing_qty',
    'Closing Value': 'closing_value',
    'Check QTY': 'check_qty',
    'Check Value': 'check_value'
  }
  return map[header] ?? null
}

const parseCsvLine = (line: string): string[] => {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result.map((s) => s.trim())
}

const makeBlankRow = (srNo: number): { id: string; values: KeyedValues } => ({
  id: `row_${srNo}`,
  values: {
    srNo: String(srNo),
  },
})

export const InventoryTable: React.FC<{ mode: Mode }> = ({ mode }) => {
  const [rows, setRows] = useState(() => [makeBlankRow(1)])
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isEditing, setIsEditing] = useState(mode === 'create')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const data = await getInventoryManagement()
        if (data && data.length > 0) {
          const loadedRows = data.map((d: Record<string, unknown>, idx: number) => {
            const values: KeyedValues = { srNo: String(idx + 1) }
            Object.keys(d).forEach(k => {
              values[k] = String(d[k] ?? '')
            })
            return { id: `row_${idx + 1}`, values }
          })
          setRows(loadedRows)
          setIsEditing(false)
        }
      } catch (err) {
        console.error('Error fetching inventory management:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const columns = useMemo(() => HEADERS, [])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const currentRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const updateRowValue = (rowId: string, key: string, value: string) => {
    if (!isEditing) return
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r
        return { ...r, values: { ...r.values, [key]: value } }
      })
    )
  }

  const handleAddRow = () => {
    if (!isEditing) return
    setRows((prev) => [...prev, makeBlankRow(prev.length + 1)])
    setPage(Math.max(1, Math.ceil((rows.length + 1) / PAGE_SIZE)))
  }

  const handleExport = () => {
    const headerRow = HEADERS.join(',')
    const dataRows = rows.map((r) => {
      return HEADERS.map((h) => {
        const key = headerToKey(h)
        const val = key ? r.values[key] ?? '' : ''
        return `"${String(val).replace(/"/g, '""')}"`
      }).join(',')
    })
    const csv = [headerRow, ...dataRows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'inventory_management.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (file: File) => {
    const text = await file.text()
    const lines = text.split(/\r?\n/).filter(Boolean)
    if (!lines.length) return

    const header = parseCsvLine(lines[0]).map((s) => s.replace(/^"|"$/g, '').trim())
    const headerIndex: Record<number, string> = {}
    header.forEach((h, idx) => {
      const key = headerToKey(h)
      if (key) headerIndex[idx] = key
    })

    const importedRows = lines.slice(1).map((line, i) => {
      const cols = parseCsvLine(line)
      const srNo = String(i + 1)
      const values: KeyedValues = { srNo }
      cols.forEach((cell, idx) => {
        const key = headerIndex[idx]
        if (key) values[key] = cell
      })
      return { id: `row_${i + 1}`, values }
    })

    setRows(importedRows)
    setPage(1)
    setIsEditing(true)
  }

  const handleSave = async () => {
    setSaveMessage('')
    setSaveError('')
    setSaving(true)
    try {
      await saveInventoryManagement(rows)
      setSaveMessage('✅ Inventory data saved successfully.')
      setIsEditing(false)
    } catch (error) {
      setSaveError((error as Error)?.message || 'Failed to save inventory data.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Inventory Table</h2>
          <div className="text-xs text-gray-500 mt-1">Mode: {mode === 'create' ? 'Create' : 'Import'}</div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(mode === 'create' || mode === 'import') && (
            <>
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                id="inventory_import_csv"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleImportFile(f)
                }}
              />

               <button
                 type="button"
                 onClick={() => {
                   if (mode === 'import') {
                     const el = document.getElementById('inventory_import_csv') as HTMLInputElement | null
                     el?.click()
                   } else {
                     handleExport()
                   }
                 }}
                 className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                 disabled={mode === 'import' ? false : !isEditing}
               >
                 {mode === 'import' ? '⬆ Import CSV' : '⬇ Export CSV'}
               </button>
            </>
          )}
          <button
            onClick={handleAddRow}
            className={`px-4 py-2 text-sm text-white rounded transition-colors ${
              isEditing ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 cursor-not-allowed'
            }`}
            disabled={!isEditing}
          >
            ➕ Add Row
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-4 py-2 text-sm text-white rounded transition-colors ${
              !isEditing ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-gray-500 hover:bg-gray-600'
            }`}
          >
            {!isEditing ? '✏️ Edit' : '🔒 Lock Editing'}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? '⏳ Saving...' : '💾 Save to Database'}
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="mb-4 px-4 py-2 text-sm rounded bg-green-50 border border-green-200 text-green-800">
          {saveMessage}
        </div>
      )}
      {saveError && (
        <div className="mb-4 px-4 py-2 text-sm rounded bg-red-50 border border-red-200 text-red-800">
          {saveError}
        </div>
      )}

      {isLoading && (
        <div className="mb-4 text-sm text-blue-600 font-medium animate-pulse">
          Loading data...
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {columns.map((h, idx) => (
                <th
                  key={idx}
                  className="px-3 py-2 text-left text-blue-600 font-semibold whitespace-nowrap min-w-[120px] border-r border-gray-200 last:border-r-0"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentRows.map((row) => (
              <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="px-1 py-1 border-r border-gray-100">
                  <input
                    className="w-full px-1.5 py-1 text-xs bg-transparent border-0 focus:outline-none"
                    value={row.values.srNo ?? ''}
                    readOnly
                  />
                </td>

                {[
                  'item_code',
                  'item_description',
                  'item_category_segment',
                  'item_uom',
                  'item_hsn_code',
                  'opening_qty',
                  'opening_value',
                  'purchase_qty',
                  'purchase_value',
                  'production_qty',
                  'production_value',
                  'stock_transfer_in_qty',
                  'stock_transfer_in_value',
                  'captive_qty',
                  'captive_value',
                  'stock_transfer_out_qty',
                  'stock_transfer_out_value',
                  'other_adjustment_qty',
                  'other_adjustment_value',
                  'sales_domestic_qty',
                  'sales_domestic_value',
                  'sales_export_qty',
                  'sales_export_value',
                  'closing_qty',
                  'closing_value',
                  'check_qty',
                  'check_value'
                ].map((key) => (
                  <td key={key} className="px-1 py-1 border-r border-gray-100 last:border-r-0">
                    <input
                      className={`w-full px-1.5 py-1 text-xs bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none ${
                        isEditing ? '' : 'cursor-default'
                      }`}
                      value={row.values[key] ?? ''}
                      onChange={(e) => updateRowValue(row.id, key, e.target.value)}
                      readOnly={!isEditing}
                    />
                  </td>
                ))}
              </tr>
            ))}
            {currentRows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                  No rows available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4 text-sm">
          <div className="text-gray-500">
            Page {page} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              First
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              Prev
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let startPage = Math.max(1, page - 2);
              let endPage = startPage + 4;
              if (endPage > totalPages) {
                endPage = totalPages;
                startPage = Math.max(1, endPage - 4);
              }
              const p = startPage + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded transition-colors ${
                    page === p
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              Last
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
