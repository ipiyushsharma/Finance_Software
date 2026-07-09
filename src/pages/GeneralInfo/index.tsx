// Path: src/pages/GeneralInfo/index.tsx
// ============================================================

import React from 'react'
import { useGeneralInfo } from '../../hooks/useGeneralInfo'
import { CompanyDetails } from './sections/CompanyDetails'
import { Reporting } from './sections/Reporting'
import { Directors } from './sections/Directors'
import { Currency } from './sections/Currency'
import { Plants } from './sections/Plants'
import { FinancialReporting } from './sections/FinancialReporting'
import { ContactInfo } from './sections/ContactInfo'

const GeneralInfo: React.FC = () => {
  const {
    formData, updateSection,
    addDirector, updateDirector, deleteDirector,
    addPlant, updatePlant, updatePlantCostAuditor, deletePlant,
    setFinancialType, setFinancialSubtype, setFinancialDateRange,
    prefillFromCIN, prefillLoading, prefillMsg,
    saveAll,
  } = useGeneralInfo()

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-6">
      <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
        General Information
      </h1>

      <div className="max-w-4xl mx-auto">
        <CompanyDetails
          data={formData.company}
          onChange={(field, val) => updateSection('company', field, val)}
          onPrefill={prefillFromCIN}
          prefillLoading={prefillLoading}
          prefillMsg={prefillMsg}
        />
        <Reporting
          data={formData.reporting}
          onChange={(field, val) => updateSection('reporting', field, val)}
        />
        <Directors
          directors={formData.directors}
          onAdd={addDirector}
          onUpdate={updateDirector}
          onDelete={deleteDirector}
        />
        <Currency
          data={formData.currency}
          onChange={(field, val) => updateSection('currency', field, val)}
        />
        <Plants
          plants={formData.plants}
          onAdd={addPlant}
          onUpdate={updatePlant}
          onUpdateCostAuditor={updatePlantCostAuditor}
          onDelete={deletePlant}
        />
        <FinancialReporting
          data={formData.financial_reporting}
          onTypeChange={setFinancialType}
          onSubtypeChange={setFinancialSubtype}
          onDateRangeChange={setFinancialDateRange}
        />
        <ContactInfo
          data={formData.contact}
          onChange={(field, val) => updateSection('contact', field, val)}
        />

        <div className="flex justify-end mt-2 mb-10">
          <button onClick={saveAll}
            className="px-8 py-2 text-sm font-semibold bg-green-500 text-white rounded
              hover:bg-green-600 transition-colors shadow-sm">
            Save All
          </button>
        </div>
      </div>
    </div>
  )
}

export default GeneralInfo