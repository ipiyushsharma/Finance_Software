// Path: src/pages/BuildMaster/index.tsx
// ============================================================

import React, { useState, useEffect, useRef } from 'react'
import { useBuildMaster } from '../../hooks/useBuildMaster'
import { FilterGate } from '../../components/FilterGate'
import { BuildTable } from './sections/BuildTable.tsx'
import { BuildForm } from './sections/BuildForm.tsx'
import { Toolbar } from './sections/Toolbar.tsx'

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

const BuildMaster: React.FC = () => {
  const {

    setSelectedPlant,
    setPeriodFrom,
    setPeriodTo,
    setFinancialReporting,
    items,
    setItems,
    editMode,
    setEditMode,
    currentPage,
    totalPages,
    setCurrentPage,
    ROWS_PER_PAGE,
    selectedItems,
    toggleItemSelection,
    selectAll,
    deselectAll,
    deleteSelected,
    saveItems,
    addColumn,
    removeColumn,
    customColumns,
    nextId,
    availableItems,
    dataLoaded,
  } = useBuildMaster()

  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<BuildItem | null>(null)
  const editingItemRef = useRef<BuildItem | null>(null)
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    editingItemRef.current = editingItem
  }, [editingItem])

  const handleAddItem = () => {
    setEditingItem(null)
    setFormErrors({})
    setShowForm(true)
  }

  const handleEditItem = (item: BuildItem) => {
    setEditingItem(item)
    setFormErrors({})
    setShowForm(true)
  }

  const handleSaveItem = (item: BuildItem) => {
    const errors: { [key: string]: string } = {}
    if (!item.fg_item_code) errors.fg_item_code = 'FG Item Code is required'
    if (!item.fg_desc) errors.fg_desc = 'FG Description is required'
    if (!item.rm_component_item_code) errors.rm_component_item_code = 'RM/Component Item Code is required'
    if (!item.bom_level) errors.bom_level = 'BOM Level is required'
    if (!item.item_uom) errors.item_uom = 'Item UOM is required'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      alert('⚠️ Please fill in all required fields:\n' + Object.values(errors).join('\n'))
      return
    }

    const currentEditingItem = editingItemRef.current
    if (currentEditingItem) {
      setItems(items.map(i => (i.id === currentEditingItem.id ? item : i)))
    } else {
      setItems([...items, item])
    }

    setShowForm(false)
    setEditingItem(null)
    editingItemRef.current = null
    setFormErrors({})
  }

  const handleRmCodeChange = (rmCode: string) => {
    const matchedItem = availableItems.find(i => i.item_code === rmCode)
    if (matchedItem && editingItem) {
      setEditingItem({
        ...editingItem,
        rm_component_item_code: rmCode,
        rm_component_desc: matchedItem.item_description || '',
        item_uom: matchedItem.base_uom || editingItem.item_uom,
      })
    } else if (!editingItem) {
      setEditingItem({
        id: nextId,
        fg_item_code: '',
        fg_desc: '',
        rm_component_item_code: rmCode,
        rm_component_desc: matchedItem?.item_description || '',
        bom_level: '',
        parent_assembly_code: '',
        item_uom: matchedItem?.base_uom || '',
        gross_std_qty_required: '',
        scrap_percent_qty: '',
        net_std_qty_required: '',
        item_unit_rate_price: '',
        total_item_cost: '',
        effective_from: '',
        effective_to: '',
        supplier_code: '',
        customer_code: '',
        remarks: '',
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <FilterGate
        showConsolidate={true}
        onFilterChange={(filters) => {
          setSelectedPlant(filters.location)
          setPeriodFrom(filters.periodFrom)
          setPeriodTo(filters.periodTo)
          setFinancialReporting(filters.financialReporting)
        }}
      >
        <div className="max-w-full mx-auto">
          <div className="bg-white rounded-lg shadow-md border border-gray-200">
            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white text-center py-3 rounded-t-lg font-semibold">
              🏭 List of Bill Material of the Company
            </div>

            <div className="p-4">
              {/* FilterBar section removed: this page uses FilterCards */}

              <Toolbar
                onAddItem={handleAddItem}
                onDeleteSelected={deleteSelected}
                onSave={saveItems}
                onToggleEdit={() => setEditMode(!editMode)}
                editMode={editMode}
                selectedCount={selectedItems.size}
                selectAll={selectAll}
                deselectAll={deselectAll}
                onAddColumn={addColumn}
                onRemoveColumn={removeColumn}
                customColumns={customColumns}
              />

              <BuildTable
                key={items.length}
                items={items}
                editMode={editMode}
                selectedItems={selectedItems}
                toggleSelection={toggleItemSelection}
                onEditItem={handleEditItem}
                currentPage={currentPage}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
                ROWS_PER_PAGE={ROWS_PER_PAGE}
                customColumns={customColumns}
              />
            </div>
          </div>

          <BuildForm
            show={showForm}
            onClose={() => setShowForm(false)}
            onSave={handleSaveItem}
            editingItem={editingItem}
            formErrors={formErrors}
            customColumns={customColumns}
            nextId={nextId}
            availableItems={availableItems}
            onRmCodeChange={handleRmCodeChange}
            dataLoaded={dataLoaded}
          />
        </div>
      </FilterGate>
    </div>
  )
}

export default BuildMaster
