// Path: src/pages/BuildMaster/sections/BuildForm.tsx

import React, { useState, useEffect } from 'react'

interface ItemMasterItem {
  id: number
  item_code: string
  item_description: string
  base_uom: string
  [key: string]: any
}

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
  show: boolean
  onClose: () => void
  onSave: (item: BuildItem) => void
  editingItem: BuildItem | null
  formErrors: { [key: string]: string }
  customColumns: string[]
  nextId: number
  availableItems: ItemMasterItem[]
  onRmCodeChange: (code: string) => void
  dataLoaded: boolean
}

export const BuildForm: React.FC<Props> = ({
  show,
  onClose,
  onSave,
  editingItem,
  formErrors,
  customColumns,
  nextId,
  availableItems,
  onRmCodeChange,
  dataLoaded,
}) => {
  const emptyItem: BuildItem = {
    id: 0,
    fg_item_code: '',
    fg_desc: '',
    rm_component_item_code: '',
    rm_component_desc: '',
    bom_level: '',
    parent_assembly_code: '',
    item_uom: '',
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
  }

  const [formData, setFormData] = useState<BuildItem>(emptyItem)
  const [searchTerm, setSearchTerm] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    if (editingItem) {
      setFormData(editingItem)
      setSearchTerm(editingItem.fg_item_code)
    } else {
      setFormData({ ...emptyItem, id: nextId })
      setSearchTerm('')
    }
    setShowDropdown(false)
  }, [editingItem, nextId, show])

  if (!show) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const handleFgItemSelect = (item: ItemMasterItem) => {
    setFormData(prev => ({
      ...prev,
      fg_item_code: item.item_code,
      fg_desc: item.item_description || prev.fg_desc,
    }))
    setSearchTerm(item.item_code)
    setShowDropdown(false)
  }

  const handleFgSearchChange = (value: string) => {
    setSearchTerm(value)
    setShowDropdown(true)
    setFormData(prev => ({ ...prev, fg_item_code: value }))
  }

  const filteredItems = dataLoaded
    ? availableItems.filter(
        item =>
          item.item_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.item_description && item.item_description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : []

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }))
    if (key === 'rm_component_item_code') onRmCodeChange(value)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold">{editingItem ? '✏️ Edit Build Item' : '➕ Add New Build Item'}</h2>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 text-xl font-bold">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <form id="buildForm" onSubmit={handleSubmit} className="space-y-4">
            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">🏭 Finished Goods (Select from Item Master)</h3>
              {!dataLoaded ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-yellow-800 text-sm">
                    ⚠️ Please select Location, Period, Financial Year, and Financial Reporting, then click "Load Data" to load Item Master items.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      FG Item Code (from Item Master) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={e => handleFgSearchChange(e.target.value)}
                      onFocus={() => dataLoaded && setShowDropdown(true)}
                      placeholder="Search item code..."
                      className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm ${
                        formErrors.fg_item_code ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                      autoComplete="off"
                      disabled={!dataLoaded}
                    />
                    {showDropdown && filteredItems.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {filteredItems.map(item => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleFgItemSelect(item)}
                            className="w-full text-left px-4 py-2.5 hover:bg-teal-50 border-b border-gray-100 last:border-b-0 transition-colors"
                          >
                            <p className="text-sm font-bold text-teal-700">{item.item_code}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{item.item_description || 'No description'}</p>
                          </button>
                        ))}
                      </div>
                    )}
                    {formErrors.fg_item_code && <p className="text-red-500 text-xs mt-1">{formErrors.fg_item_code}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      FG Desc (auto-filled) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.fg_desc}
                      onChange={e => handleChange('fg_desc', e.target.value)}
                      className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm bg-gray-50 ${
                        formErrors.fg_desc ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                      readOnly
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📦 RM/Component Details</h3>
              {!dataLoaded ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-yellow-800 text-sm">
                    ⚠️ Please select Location, Period, Financial Year, and Financial Reporting, then click "Load Data" to load Item Master items.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      RM/Component Item Code <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.rm_component_item_code}
                      onChange={e => handleChange('rm_component_item_code', e.target.value)}
                      className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm ${
                        formErrors.rm_component_item_code ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      }`}
                      required
                      disabled={!dataLoaded}
                    >
                      <option value="">-- Select from Item Master --</option>
                      {availableItems.map(item => (
                        <option key={item.id} value={item.item_code}>
                          {item.item_code} - {item.item_description}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">RM/Component Desc</label>
                    <input
                      type="text"
                      value={formData.rm_component_desc}
                      onChange={e => handleChange('rm_component_desc', e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                      readOnly
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📋 BOM Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    BOM Level <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.bom_level}
                    onChange={e => handleChange('bom_level', e.target.value)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm ${
                      formErrors.bom_level ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Parent Assembly Code</label>
                  <input
                    type="text"
                    value={formData.parent_assembly_code}
                    onChange={e => handleChange('parent_assembly_code', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Item UOM <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.item_uom}
                    onChange={e => handleChange('item_uom', e.target.value)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm ${
                      formErrors.item_uom ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📊 Quantity & Cost</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Gross Std Qty Required</label>
                  <input
                    type="number"
                    value={formData.gross_std_qty_required}
                    onChange={e => handleChange('gross_std_qty_required', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Scrap Percent/Qty</label>
                  <input
                    type="number"
                    value={formData.scrap_percent_qty}
                    onChange={e => handleChange('scrap_percent_qty', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Net Std Qty Required</label>
                  <input
                    type="number"
                    value={formData.net_std_qty_required}
                    onChange={e => handleChange('net_std_qty_required', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Item Unit Rate/Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.item_unit_rate_price}
                    onChange={e => handleChange('item_unit_rate_price', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Total Item Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.total_item_cost}
                    onChange={e => handleChange('total_item_cost', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📅 Dates & Codes</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Effective From</label>
                  <input
                    type="date"
                    value={formData.effective_from}
                    onChange={e => handleChange('effective_from', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Effective To</label>
                  <input
                    type="date"
                    value={formData.effective_to}
                    onChange={e => handleChange('effective_to', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Supplier Code</label>
                  <input
                    type="text"
                    value={formData.supplier_code}
                    onChange={e => handleChange('supplier_code', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Customer Code</label>
                  <input
                    type="text"
                    value={formData.customer_code}
                    onChange={e => handleChange('customer_code', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Remarks</label>
              <textarea
                value={formData.remarks}
                onChange={e => handleChange('remarks', e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                rows={2}
              />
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

            <div className="border-t pt-4 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium">
                ❌ Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium">
                {editingItem ? '💾 Update' : '➕ Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

