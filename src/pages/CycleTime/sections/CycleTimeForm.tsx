import React, { useState, useEffect } from 'react'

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
  show: boolean
  onClose: () => void
  onSave: (item: CycleTimeItem) => void
  editingItem: CycleTimeItem | null
  formErrors: { [key: string]: string }
  customColumns: string[]
  nextId: number
}

export const CycleTimeForm: React.FC<Props> = ({ show, onClose, onSave, editingItem, formErrors, customColumns, nextId }) => {
  const emptyItem: CycleTimeItem = {
    id: 0,
    routing_id: '',
    fg_item_code: '',
    fg_desc: '',
    operation_seq: '',
    operation_code: '',
    operation_description: '',
    operation_uom: '',
    work_center_code: '',
    machine_setup_time_min: '',
    standard_machine_process_time_min: '',
    standard_labour_time_min: '',
    total_time_min: '',
    labour_category: '',
    quality_check: '',
    effective_from: '',
    effective_to: '',
    remarks: '',
  }

  const [formData, setFormData] = useState<CycleTimeItem>(emptyItem)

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
    setFormData(prev => {
      const updated = { ...prev, [key]: value }
      if (key === 'standard_machine_process_time_min' || key === 'standard_labour_time_min') {
        const machine = key === 'standard_machine_process_time_min' ? parseFloat(value) || 0 : parseFloat(prev.standard_machine_process_time_min) || 0
        const labour = key === 'standard_labour_time_min' ? parseFloat(value) || 0 : parseFloat(prev.standard_labour_time_min) || 0
        updated.total_time_min = String(machine + labour)
      }
      return updated
    })
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold">{editingItem ? '✏️ Edit Cycle Time' : '➕ Add New Cycle Time'}</h2>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 text-xl font-bold">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <form id="cycleTimeForm" onSubmit={handleSubmit} className="space-y-4">
            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📋 Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Routing ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.routing_id}
                    onChange={e => handleChange('routing_id', e.target.value)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm ${
                      formErrors.routing_id ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    FG Item Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fg_item_code}
                    onChange={e => handleChange('fg_item_code', e.target.value)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm ${
                      formErrors.fg_item_code ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">FG Desc</label>
                  <input
                    type="text"
                    value={formData.fg_desc}
                    onChange={e => handleChange('fg_desc', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">⚙️ Operation Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Operation Seq <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.operation_seq}
                    onChange={e => handleChange('operation_seq', e.target.value)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm ${
                      formErrors.operation_seq ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Operation Code</label>
                  <input
                    type="text"
                    value={formData.operation_code}
                    onChange={e => handleChange('operation_code', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Operation Description</label>
                  <input
                    type="text"
                    value={formData.operation_description}
                    onChange={e => handleChange('operation_description', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Operation UOM</label>
                  <input
                    type="text"
                    value={formData.operation_uom}
                    onChange={e => handleChange('operation_uom', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Work/Center Code Cost</label>
                  <input
                    type="text"
                    value={formData.work_center_code}
                    onChange={e => handleChange('work_center_code', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">⏱️ Time Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Machine Setup Time Min</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.machine_setup_time_min}
                    onChange={e => handleChange('machine_setup_time_min', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Std Machine/Process Time Min</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.standard_machine_process_time_min}
                    onChange={e => handleChange('standard_machine_process_time_min', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Std Labour Time Min</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.standard_labour_time_min}
                    onChange={e => handleChange('standard_labour_time_min', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Total Time Min (10+11)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.total_time_min}
                    onChange={e => handleChange('total_time_min', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Labour Category</label>
                  <input
                    type="text"
                    value={formData.labour_category}
                    onChange={e => handleChange('labour_category', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quality Check (Y/N)</label>
                  <select
                    value={formData.quality_check}
                    onChange={e => handleChange('quality_check', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="">-- Select --</option>
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-bold text-gray-700 mb-3">📅 Dates & Remarks</h3>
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
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Remarks</label>
                  <textarea
                    value={formData.remarks}
                    onChange={e => handleChange('remarks', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                    rows={2}
                  />
                </div>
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
          <button type="submit" form="cycleTimeForm" className="px-6 py-2.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 font-medium">
            {editingItem ? '💾 Update' : '➕ Add'}
          </button>
        </div>
      </div>
    </div>
  )
}

