// Path: src/pages/ItemMaster/sections/ItemForm.tsx
// ============================================================

import React, { useState, useEffect } from 'react'

interface Item {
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
  show: boolean
  onClose: () => void
  onSave: (item: Item) => void
  editingItem: Item | null
  formErrors: { [key: string]: string }
  customColumns: string[]
  nextId: number
}

const FORM_FIELDS = [
  { key: 'item_code', label: 'Inv. Item Code', required: true, type: 'text', placeholder: 'e.g., ITM-001' },
  { key: 'item_description', label: 'Inv. Description', required: true, type: 'text', placeholder: 'Full item description' },
  { key: 'item_type', label: 'Inv. Type', required: true, type: 'select', options: ['RM', 'WIP', 'SFG', 'Store', 'FG'] },
  { key: 'item_sub_category', label: 'Inv. Group', required: false, type: 'text', placeholder: 'e.g., Raw Material' },
  { key: 'hsn_sac_code', label: 'Inv. HSN/SAC', required: false, type: 'text', placeholder: 'e.g., 8471.30' },
  { key: 'make_or_buy', label: 'Source (Make/Buy)', required: true, type: 'select', options: ['Make', 'Buy'] },
  { key: 'base_uom', label: 'Inv. Base UOM', required: true, type: 'text', placeholder: 'e.g., Nos, Kg' },
  { key: 'purchase_uom', label: 'Inv. Pur. UOM', required: true, type: 'text', placeholder: 'e.g., Nos, Kg' },
  { key: 'inventory_uom', label: 'Stock UOM', required: true, type: 'text', placeholder: 'e.g., Nos, Kg' },
  { key: 'conversion_factor', label: 'Factor', required: false, type: 'text', placeholder: 'e.g., 1.0' },
  { key: 'date', label: 'Inv. Date', required: false, type: 'date', placeholder: '' },
  { key: 'customer_code', label: 'Client Code', required: false, type: 'text', placeholder: 'e.g., CUST-001' },
  { key: 'customer_name', label: 'Client Name', required: false, type: 'text', placeholder: 'e.g., XYZ Customer' },
  { key: 'vendor_code', label: 'Sup. Code', required: false, type: 'text', placeholder: 'e.g., VEND-001' },
  { key: 'vendor_name', label: 'Supplier Name', required: false, type: 'text', placeholder: 'e.g., ABC Suppliers' },
  { key: 'reorder_level', label: 'Stock Level', required: false, type: 'number', placeholder: 'e.g., 100' },
  { key: 'reorder_qty', label: 'Stock Qty', required: false, type: 'number', placeholder: 'e.g., 500' },
]

export const ItemForm: React.FC<Props> = ({ show, onClose, onSave, editingItem, formErrors, customColumns, nextId }) => {
  const emptyItem: Item = {
    id: 0,
    item_code: '',
    item_description: '',
    item_type: '',
    item_sub_category: '',
    hsn_sac_code: '',
    make_or_buy: '',
    base_uom: '',
    purchase_uom: '',
    inventory_uom: '',
    conversion_factor: '',
    date: '',
    customer_code: '',
    customer_name: '',
    vendor_code: '',
    vendor_name: '',
    reorder_level: '',
    reorder_qty: '',
  }

  const [formData, setFormData] = useState<Item>(emptyItem)

  useEffect(() => {
    if (editingItem) setFormData(editingItem)
    else setFormData({ ...emptyItem, id: nextId })
  }, [editingItem, nextId, show])

  if (!show) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }
  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }))
  }

  const renderField = (field: any) => {
    const error = formErrors[field.key]
    const value = formData[field.key] || ''

    return (
      <div key={field.key}>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        {field.type === 'select' ? (
          <select
            value={value}
            onChange={e => handleChange(field.key, e.target.value)}
            className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm ${
              error ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            required={field.required}
          >
            <option value="">-- Select --</option>
            {field.options?.map((opt: string) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={field.type || 'text'}
            value={value}
            onChange={e => handleChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm ${
              error ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            required={field.required}
          />
        )}
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold">{editingItem ? '✏️ Edit Item' : '➕ Add New Item'}</h2>
            <p className="text-sm text-indigo-100 mt-1">
              {editingItem ? `Editing: ${editingItem.item_code}` : 'Fill in the item details below'}
            </p>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 text-xl font-bold">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="itemForm" onSubmit={handleSubmit} className="space-y-6">
            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📋 Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField(FORM_FIELDS[0])}
                {renderField(FORM_FIELDS[1])}
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📂 Type & Category</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField(FORM_FIELDS[2])}
                {renderField(FORM_FIELDS[3])}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {renderField(FORM_FIELDS[4])}
                {renderField(FORM_FIELDS[5])}
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📦 Unit of Measurement</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderField(FORM_FIELDS[6])}
                {renderField(FORM_FIELDS[7])}
                {renderField(FORM_FIELDS[8])}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">{renderField(FORM_FIELDS[9])}</div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📅 Date & Vendor/Customer</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField(FORM_FIELDS[10])}
                {renderField(FORM_FIELDS[13])}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {renderField(FORM_FIELDS[14])}
                {renderField(FORM_FIELDS[11])}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">{renderField(FORM_FIELDS[12])}</div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📊 Reorder Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderField(FORM_FIELDS[15])}
                {renderField(FORM_FIELDS[16])}
                {renderField(FORM_FIELDS[17])}
              </div>
            </div>

            {customColumns.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="text-sm font-bold text-gray-700 mb-3">📝 Custom Fields</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customColumns.map((col, idx) => (
                    <div key={idx}>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">{col}</label>
                      <input
                        type="text"
                        value={formData[`custom_${idx}`] || ''}
                        onChange={e => handleChange(`custom_${idx}`, e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
          <button type="button" onClick={onClose} className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium">
            ❌ Cancel
          </button>
          <button type="submit" form="itemForm" className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
            {editingItem ? '💾 Update' : '➕ Add'}
          </button>
        </div>
      </div>
    </div>
  )
}

