// Path: src/pages/CycleTime/index.tsx
// ============================================================

import React, { useState } from 'react'
import { useCycleTime } from '../../hooks/useCycleTime'
import { FilterGate } from '../../components/FilterGate'
import { CycleTimeTable } from './sections/CycleTimeTable.tsx'
import { CycleTimeForm } from './sections/CycleTimeForm.tsx'
import { Toolbar } from './sections/Toolbar.tsx'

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

const CycleTime: React.FC = () => {
  const {
    selectedPlant,
    setSelectedPlant,
    periodFrom,
    setPeriodFrom,
    periodTo,
    setPeriodTo,
    financialReporting,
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
  } = useCycleTime()

  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<CycleTimeItem | null>(null)
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

  const handleAddItem = () => {
    setEditingItem(null)
    setFormErrors({})
    setShowForm(true)
  }

  const handleEditItem = (item: CycleTimeItem) => {
    setEditingItem(item)
    setFormErrors({})
    setShowForm(true)
  }

  const handleSaveItem = (item: CycleTimeItem) => {
    const errors: { [key: string]: string } = {}
    if (!item.routing_id) errors.routing_id = 'Routing ID is required'
    if (!item.fg_item_code) errors.fg_item_code = 'FG Item Code is required'
    if (!item.operation_seq) errors.operation_seq = 'Operation Seq is required'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    if (editingItem) setItems(items.map(i => (i.id === item.id ? item : i)))
    else setItems([...items, item])

    setShowForm(false)
    setEditingItem(null)
    setFormErrors({})
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-full mx-auto">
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
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-center py-3 rounded-t-lg font-semibold">
              ⏱️ Cycle Time of Product of the Company
            </div>

            <div className="p-4">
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

              <CycleTimeTable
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
          </FilterGate>
        </div>

        <CycleTimeForm
          show={showForm}
          onClose={() => setShowForm(false)}
          onSave={handleSaveItem}
          editingItem={editingItem}
          formErrors={formErrors}
          customColumns={customColumns}
          nextId={nextId}
        />
      </div>
    </div>
  )
}

export default CycleTime
