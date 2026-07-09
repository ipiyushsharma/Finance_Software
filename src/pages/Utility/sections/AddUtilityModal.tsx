// Path: src/pages/Utility/sections/AddUtilityModal.tsx
// ============================================================

import React, { useState } from 'react'
import type { TopInfoRow } from '../../../types/utility'

interface Props {
  onCreate: (name: string, topInfoRows: TopInfoRow[]) => void
  onClose:  () => void
}

const emptyRow = (): TopInfoRow => ({ label: '', unit: '', value: '' })

export const AddUtilityModal: React.FC<Props> = ({ onCreate, onClose }) => {
  const [name,     setName]     = useState('')
  const [infoRows, setInfoRows] = useState<TopInfoRow[]>([emptyRow()])
  const [nameErr,  setNameErr]  = useState('')

  const addInfoRow = () => {
    setInfoRows(prev => [...prev, emptyRow()])
  }

  const deleteInfoRow = (index: number) => {
    setInfoRows(prev => prev.filter((_, i) => i !== index))
  }

  const updateInfoRow = (index: number, field: keyof TopInfoRow, value: string) => {
    setInfoRows(prev => prev.map((row, i) => i === index ? { ...row, [field]: value } : row))
  }

  const handleCreate = () => {
    if (!name.trim()) {
      setNameErr('Utility name required')
      return
    }
    setNameErr('')
    onCreate(name.trim(), infoRows)
  }

  return (
    // Backdrop
    <div className="fixed inset-0 backdrop-blur-sm  bg-opacity-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-blue-600 font-semibold text-lg">Add New Utility</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        {/* Utility Name */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Utility Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setNameErr('') }}
            placeholder="e.g. Cooling Tower"
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
          />
          {nameErr && <p className="text-red-500 text-xs mt-1">{nameErr}</p>}
        </div>

        {/* Top Info Rows Builder */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Technical Info Rows
            </label>
            <button
              onClick={addInfoRow}
              className="text-blue-600 text-xs font-medium hover:underline"
            >
              + Add Row
            </button>
          </div>

          <div className="border border-gray-200 rounded overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-3 py-2 text-left text-gray-600 font-medium">Label</th>
                  <th className="px-3 py-2 text-left text-gray-600 font-medium">Unit</th>
                  <th className="px-3 py-2 text-center text-gray-600 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {infoRows.map((row, index) => (
                  <tr key={index} className="border-t border-gray-100">
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.label}
                        onChange={e => updateInfoRow(index, 'label', e.target.value)}
                        placeholder="e.g. Installed capacity"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.unit}
                        onChange={e => updateInfoRow(index, 'unit', e.target.value)}
                        placeholder="e.g. KVA"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => deleteInfoRow(index)}
                        disabled={infoRows.length === 1}
                        className="text-red-500 hover:text-red-700 text-xs disabled:opacity-30"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded"
          >
            Create
          </button>
        </div>

      </div>
    </div>
  )
}