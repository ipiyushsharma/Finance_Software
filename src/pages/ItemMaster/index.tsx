// Path: src/pages/ItemMaster/index.tsx
// ============================================================

import React, { useState } from 'react'
import { useItemMaster } from '../../hooks/useItemMaster.ts'
import { FilterGate } from '../../components/FilterGate'
import { ItemTable } from './sections/ItemTable.tsx'
import { ItemForm } from './sections/ItemForm.tsx'
import { Toolbar } from './sections/Toolbar.tsx'
import * as XLSX from 'xlsx'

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

const COLUMN_MAP: { [key: string]: string } = {
  itemcode: 'item_code',
  itemno: 'item_code',
  code: 'item_code',
  partno: 'item_code',
  materialpartno: 'item_code',

  itemdescription: 'item_description',
  itemdesc: 'item_description',
  itemdes: 'item_description',
  description: 'item_description',

  itemtype: 'item_type',
  partstatus: 'item_type',
  type: 'item_type',
  rmwipsfgstorefg: 'item_type',

  itemsubcategory: 'item_sub_category',
  subcategory: 'item_sub_category',
  subcat: 'item_sub_category',
  subcateg: 'item_sub_category',

  hsnsaccode: 'hsn_sac_code',
  hsnsac: 'hsn_sac_code',
  hsncode: 'hsn_sac_code',
  saccode: 'hsn_sac_code',
  hsn: 'hsn_sac_code',
  sac: 'hsn_sac_code',

  makeorbuymodel: 'make_or_buy',
  makeorbuy: 'make_or_buy',
  makebuy: 'make_or_buy',

  baseuom: 'base_uom',
  uom: 'base_uom',
  unit: 'base_uom',
  purchaseuom: 'purchase_uom',
  inventoryuom: 'inventory_uom',

  conversionfactor: 'conversion_factor',
  conversio: 'conversion_factor',
  confactor: 'conversion_factor',

  date: 'date',
  invdate: 'date',
  createddate: 'date',
  enrtydate: 'date',
  effectivedate: 'date',

  customercode: 'customer_code',
  custcode: 'customer_code',
  buyer: 'customer_code',
  customername: 'customer_name',
  custname: 'customer_name',
  buyername: 'customer_name',

  vendorcode: 'vendor_code',
  vender: 'vendor_code',
  vendercode: 'vendor_code',
  supplier: 'vendor_code',
  supcode: 'vendor_code',
  vendorname: 'vendor_name',
  vendername: 'vendor_name',
  suppliername: 'vendor_name',
  supname: 'vendor_name',

  reorderlevel: 'reorder_level',
  reorded: 'reorder_level',
  reorderqty: 'reorder_qty',
}

const DEFAULT_COLUMNS = [
  'item_code',
  'item_description',
  'item_type',
  'item_sub_category',
  'hsn_sac_code',
  'make_or_buy',
  'base_uom',
  'purchase_uom',
  'inventory_uom',
  'conversion_factor',
  'date',
  'vendor_code',
  'vendor_name',
  'customer_code',
  'customer_name',
  'reorder_level',
  'reorder_qty',
]

const ItemMaster: React.FC = () => {
  const {
    selectedPlant,
    setSelectedPlant,
    periodFrom,
    setPeriodFrom,
    periodTo,
    setPeriodTo,
    financialType,
    customYear,
    financialReporting,
    setFinancialReporting,
    items,
    setItems,
    editMode,
    setEditMode,
    currentPage,
    setCurrentPage,
    ROWS_PER_PAGE,
    selectedItems,
    setSelectedItems,
    toggleItemSelection,
    selectAll,
    deselectAll,
    setIsLoading,
    addColumn,
    removeColumn,
    customColumns,
    nextId,
  } = useItemMaster()

  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<ItemMasterItem | null>(null)
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})
  const [searchTerm, setSearchTerm] = useState('')

  const actionsLocked = !selectedPlant || !financialReporting
  const ensureReady = () => {
    if (actionsLocked) {
      alert('⚠️ Please select Plant Location and Financial Reporting first')
      return false
    }
    return true
  }

  const handleRepeatItems = () => {
    if (selectedItems.size === 0) {
      alert('⚠️ Please select items to repeat')
      return
    }
    const count = prompt(`Repeat ${selectedItems.size} item(s) how many times?`, '1')
    if (!count || isNaN(Number(count))) return

    const repeatCount = parseInt(count)
    const newItems: ItemMasterItem[] = []
    let idCounter = Date.now()

    for (let r = 0; r < repeatCount; r++) {
      items.forEach(item => {
        if (selectedItems.has(item.id)) {
          const { id, ...itemData } = item
          newItems.push({ ...itemData, id: idCounter++ })
        }
      })
    }

    setItems([...items, ...newItems])
    setSelectedItems(new Set())
    alert(`✅ Repeated ${selectedItems.size * repeatCount} items! Click Save to store in database.`)
  }

  const handleDeleteSelectedFromDB = async () => {
    if (selectedItems.size === 0) {
      alert('⚠️ No items selected')
      return
    }
    if (!selectedPlant || !periodFrom || !periodTo || !financialType || !financialReporting) {
      alert('⚠️ Please select all filters first (Plant, Period, Financial Type, Financial Reporting)')
      return
    }
    if (!confirm(`Delete ${selectedItems.size} items from DATABASE? This cannot be undone!`)) return

    const idsToDelete = Array.from(selectedItems)
    setItems(prev => prev.filter(item => !selectedItems.has(item.id)))
    setSelectedItems(new Set())

    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/delete-items-from-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plant_name: selectedPlant,
          period_from: periodFrom,
          period_to: periodTo,
          financial_type: financialType,
          financial_reporting: financialReporting,
          item_ids: idsToDelete,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Delete failed')

      alert(`✅ Deleted ${data.count || idsToDelete.length} items from database!`)
    } catch (err) {
      console.error('Delete from DB failed:', err)
      alert('❌ Delete failed: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteAllFromDB = async () => {
    if (!selectedPlant || !periodFrom || !periodTo) {
      alert('⚠️ Please select Plant and Period first')
      return
    }

    if (!confirm('⚠️ Are you sure you want to delete ALL items for this plant and period? This cannot be undone!')) return

    try {
      setIsLoading(true)
      const response = await fetch('http://localhost:8000/api/delete-all-item-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plant_name: selectedPlant,
          period_from: periodFrom,
          period_to: periodTo,
          financial_type: financialType,
          financial_reporting: financialReporting,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Delete all failed')

      setItems([])
      setSelectedItems(new Set())
      alert(`✅ Successfully deleted ${data.deleted_count || 0} items from database!`)
    } catch (err) {
      console.error('Delete all from DB failed:', err)
      alert('❌ Failed to delete all data: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddItem = () => {
    if (!ensureReady()) return
    setEditingItem(null)
    setFormErrors({})
    setShowForm(true)
  }

  const handleEditItem = (item: ItemMasterItem) => {
    if (!ensureReady()) return
    setEditingItem(item)
    setFormErrors({})
    setShowForm(true)
  }

  const handleSaveItem = (item: ItemMasterItem) => {
    if (!ensureReady()) return
    const errors: { [key: string]: string } = {}
    if (!item.item_code) errors.item_code = 'Item Code is required'
    if (!item.item_description) errors.item_description = 'Description is required'
    if (!item.item_type) errors.item_type = 'Item Type is required'
    if (!item.make_or_buy) errors.make_or_buy = 'Make/Buy is required'
    if (!item.base_uom) errors.base_uom = 'Base UOM is required'
    if (!item.purchase_uom) errors.purchase_uom = 'Purchase UOM is required'
    if (!item.inventory_uom) errors.inventory_uom = 'Inventory UOM is required'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    if (editingItem) setItems(items.map(i => (i.id === item.id ? item : i)))
    else setItems([...items, { ...item, id: Date.now() }])

    setShowForm(false)
    setEditingItem(null)
    setFormErrors({})
  }

  const deleteSelected = () => {
    if (!ensureReady()) return
    if (selectedItems.size === 0) return alert('⚠️ No items selected')
    if (!confirm(`Delete ${selectedItems.size} items from table? (Click Save to persist changes)`)) return
    setItems(prev => prev.filter(item => !selectedItems.has(item.id)))
    setSelectedItems(new Set())
  }

  const filteredItems = searchTerm.trim()
    ? items.filter(
      item =>
        String(item.item_code).toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(item.item_description).toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(item.hsn_sac_code).toLowerCase().includes(searchTerm.toLowerCase())
    )
    : items

  const handleSaveItems = async (itemsOverride?: ItemMasterItem[], customColumnsOverride?: string[]) => {
    if (!ensureReady()) return

    const dataToSave = itemsOverride ?? items
    const colsToUse = customColumnsOverride ?? customColumns

    if (dataToSave.length === 0) return alert('⚠️ No items to save')
    if (!selectedPlant) return alert('⚠️ Please select a plant')

    setIsLoading(true)
    const customColumnsData = colsToUse.map((col, idx) => ({ index: idx, name: col, key: `custom_${idx}` }))

    // Chunk settings
    const CHUNK_SIZE = 2000
    const totalItems = dataToSave.length
    const totalChunks = Math.ceil(totalItems / CHUNK_SIZE)

    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE
        const end = Math.min(start + CHUNK_SIZE, totalItems)
        const chunkItems = dataToSave.slice(start, end)
        const isFirstChunk = i === 0

        const payload = {
          plant_name: selectedPlant,
          period_from: periodFrom || null,
          period_to: periodTo || null,
          financial_type: financialType,
          custom_year: customYear || null,
          financial_reporting: financialReporting,
          custom_columns: customColumnsData,
          is_append: !isFirstChunk,
          items: chunkItems.map(item => {
            const payloadItem: any = {
              item_code: item.item_code || '',
              item_description: item.item_description || '',
              item_type: item.item_type || '',
              item_sub_category: item.item_sub_category || '',
              hsn_sac_code: item.hsn_sac_code || '',
              make_or_buy: item.make_or_buy || '',
              base_uom: item.base_uom || '',
              purchase_uom: item.purchase_uom || '',
              inventory_uom: item.inventory_uom || '',
              conversion_factor: item.conversion_factor || '',
              date: item.date || null,
              customer_code: item.customer_code || '',
              customer_name: item.customer_name || '',
              vendor_code: item.vendor_code || '',
              vendor_name: item.vendor_name || '',
              reorder_level: item.reorder_level || '',
              reorder_qty: item.reorder_qty || '',
              custom_values: {},
            }

            // Also include original header keys if any (for safety)
            Object.keys(item).forEach(key => {
              if (key.startsWith('custom_')) {
                payloadItem.custom_values[key] = item[key]
              }
            })

            return payloadItem
          }),
        }

        console.log(`🚀 Sending batch ${i + 1}/${totalChunks} (${chunkItems.length} items)...`)

        const response = await fetch('http://localhost:8000/api/save-item-master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        let data;
        try {
          data = await response.json()
        } catch (e) {
          throw new Error(`Server returned an invalid response (Status ${response.status}). Batch ${i + 1} failed.`)
        }

        if (!response.ok) throw new Error(data.error || data.details || `Chunk ${i + 1} failed`)
      }

      alert(`✅ Successfully saved ${totalItems} items in ${totalChunks} batches!`)
      setEditMode(false)
    } catch (err: any) {
      console.error('❌ Save failed:', err)
      alert('❌ Save failed: ' + (err.message || 'Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleImport = (file: File) => {
    if (!ensureReady()) return
    const fileName = file.name.toLowerCase()
    const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls')

    if (isExcel) {
      const reader = new FileReader()
      reader.onload = e => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: 'array' })
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
          const jsonData: any[][] = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })
          processImportedData(jsonData)
        } catch (err) {
          console.error('Excel import error:', err)
          alert('❌ Failed to parse Excel file')
        }
      }
      reader.readAsArrayBuffer(file)
    } else {
      const reader = new FileReader()
      reader.onload = e => {
        try {
          const text = e.target?.result as string
          const rows: string[][] = []
          let row: string[] = []
          let cell = ''
          let insideQuotes = false

          for (let i = 0; i < text.length; i++) {
            const char = text[i]
            if (char === '"' && text[i + 1] === '"') {
              cell += '"'
              i++
            } else if (char === '"') insideQuotes = !insideQuotes
            else if (char === ',' && !insideQuotes) {
              row.push(cell.trim())
              cell = ''
            } else if ((char === '\n' || char === '\r') && !insideQuotes) {
              if (cell || row.length) {
                row.push(cell.trim())
                rows.push(row)
              }
              row = []
              cell = ''
            } else cell += char
          }
          if (cell || row.length) {
            row.push(cell.trim())
            rows.push(row)
          }
          processImportedData(rows)
        } catch (err) {
          console.error('CSV import error:', err)
          alert('❌ Failed to parse CSV file')
        }
      }
      reader.readAsText(file)
    }
  }

  const processImportedData = (rows: any[][]) => {
    if (rows.length < 2) {
      alert('❌ File is empty or only contains headers')
      return
    }

    const fileHeaders = rows[0].map((h: any) => String(h || '').trim())
    const isStandardHeader = (header: string) => {
      const norm = header.toLowerCase().replace(/[^a-z0-9]/g, '')
      return Boolean(COLUMN_MAP[norm] || DEFAULT_COLUMNS.includes(norm) || DEFAULT_COLUMNS.includes(header))
    }

    const newCustomHeaders = fileHeaders.filter(h => h && !isStandardHeader(h))
    newCustomHeaders.forEach(h => addColumn(h))

    const startIdx = customColumns.length
    // Build the final custom columns list (existing + new ones from CSV)
    // const finalCustomColumns = [
    //   ...customColumns,
    //   ...newCustomHeaders.filter(h => !customColumns.includes(h)),
    // ]
    const newCustomIndexByHeader = new Map<string, number>()
    newCustomHeaders.forEach((h, idx) => newCustomIndexByHeader.set(h, idx))

    const importedItems: ItemMasterItem[] = []
    for (let i = 1; i < rows.length; i++) {
      const dataRow = rows[i]
      if (!dataRow || dataRow.length < 1) continue

      const item: any = { id: nextId + importedItems.length }

      fileHeaders.forEach((header, colIdx) => {
        const val = dataRow[colIdx] !== undefined ? String(dataRow[colIdx]).trim() : ''

        const norm = header.toLowerCase().replace(/[^a-z0-9]/g, '')
        const standardKey = COLUMN_MAP[norm]
        if (standardKey) item[standardKey] = val
        else {
          const newIdx = newCustomIndexByHeader.get(header)
          if (newIdx !== undefined) item[`custom_${startIdx + newIdx}`] = val
        }

        if (header) item[header] = val
      })

      importedItems.push(item as ItemMasterItem)
    }

    setItems(importedItems)
    alert(`✅ Imported ${importedItems.length} items! Click the 💾 Save button to store them in the database.`)
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-full mx-auto">
        {/* <div className="mb-4 bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <FilterBar
            plants={plants}
            selectedPlant={selectedPlant}
            onPlantChange={setSelectedPlant}
            periodFrom={periodFrom}
            periodTo={periodTo}
            onPeriodFromChange={setPeriodFrom}
            onPeriodToChange={setPeriodTo}
            financialType={financialType}
            onFinancialTypeChange={setFinancialType}
            customYear={customYear}
            onCustomYearChange={setCustomYear}
            financialReporting={financialReporting}
            onFinancialReportingChange={setFinancialReporting}
            onLoad={loadPlantData}
            isLoading={isLoading}
          />
        </div> */}

        <div className="bg-white rounded-lg shadow-md border border-gray-200">
          <FilterGate
            showConsolidate={true}
            onFilterChange={(filters) => {
              setSelectedPlant(filters.location)
              setPeriodFrom(filters.periodFrom)
              setPeriodTo(filters.periodTo)
              setFinancialReporting(filters.financialReporting)
            }}
          >
            <div className="bg-indigo-600 text-white text-center py-3 rounded-t-lg font-semibold">📦 Item Master of the Company</div>

            <div className="p-4">
              <div className="mb-4">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search by Item Code, Description, or HSN/SAC Code..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  />
                </div>
              </div>

              <Toolbar
                onAddItem={handleAddItem}
                onRepeatItems={() => (ensureReady() ? handleRepeatItems() : undefined)}
                onDeleteSelected={deleteSelected}
                onDeleteSelectedFromDB={() => (ensureReady() ? handleDeleteSelectedFromDB() : undefined)}
                onDeleteAll={() => (ensureReady() ? handleDeleteAllFromDB() : undefined)}
                onSave={handleSaveItems}
                onToggleEdit={() => (ensureReady() ? setEditMode(!editMode) : undefined)}
                onImport={handleImport}
                editMode={editMode}
                selectedCount={selectedItems.size}
                selectAll={() => (ensureReady() ? selectAll() : undefined)}
                deselectAll={() => (ensureReady() ? deselectAll() : undefined)}
                onAddColumn={name => (ensureReady() ? addColumn(name) : undefined)}
                onRemoveColumn={index => (ensureReady() ? removeColumn(index) : undefined)}
                customColumns={customColumns}
                itemCount={items.length}
                items={items}
                lockActions={actionsLocked}
              />

              <ItemTable
                items={filteredItems}
                editMode={editMode}
                selectedItems={selectedItems}
                toggleSelection={toggleItemSelection}
                onEditItem={handleEditItem}
                currentPage={currentPage}
                totalPages={Math.max(1, Math.ceil(filteredItems.length / ROWS_PER_PAGE))}
                setCurrentPage={setCurrentPage}
                ROWS_PER_PAGE={ROWS_PER_PAGE}
                customColumns={customColumns}
              />
            </div>
          </FilterGate>
        </div>

        <ItemForm
          show={showForm}
          onClose={() => setShowForm(false)}
          onSave={handleSaveItem}
          editingItem={editingItem}
          formErrors={formErrors}
          customColumns={customColumns}
          nextId={nextId}
        />
      </div>

      {/* Loading overlay removed as requested */}
    </div>
  )
}

export default ItemMaster
