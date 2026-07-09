import React from 'react'

type ViewMode = 'option' | 'create' | 'import'

interface Props {
  viewMode: ViewMode
  onSelect: (mode: 'create' | 'import') => void
  onProceed: (mode: 'create' | 'import') => void
}

export const OverheadProductOptionSelector: React.FC<Props> = ({
  viewMode,
  onSelect,
  onProceed,
}) => {
  const proceedMode: 'create' | 'import' = viewMode === 'import' ? 'import' : 'create'

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
      <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 mb-6">Choose Option</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-lg mx-auto">
        {(
          [
            { value: 'create' as const, icon: '➕', title: 'Create', desc: 'Add entries manually' },
            { value: 'import' as const, icon: '📥', title: 'Import', desc: ' Inventory & Absorption Base' },
          ]
        ).map((opt) => (
          <label key={opt.value} className="cursor-pointer">
            <input
              type="radio"
              name="overheadProductOption"
              value={opt.value}
              className="hidden"
              checked={opt.value === viewMode}
              onChange={() => onSelect(opt.value)}
            />
            <div
              className={`border-2 rounded-xl p-6 text-center transition-all duration-200 ${
                opt.value === viewMode
                  ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-md hover:-translate-y-1'
              }`}
            >
              <div className="text-3xl mb-2">{opt.icon}</div>
              <h3 className="text-sm font-semibold text-gray-800">{opt.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{opt.desc}</p>
            </div>
          </label>
        ))}
      </div>

      <div className="flex justify-center mt-6">
        <button
          type="button"
          onClick={() => onProceed(proceedMode)}
          className="px-6 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Proceed
        </button>
      </div>
    </div>
  )
}


