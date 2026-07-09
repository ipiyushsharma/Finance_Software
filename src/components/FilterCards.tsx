// FilterCards - 4 cards centered, 300x300px each
// NO localStorage - manages own state

import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

interface FilterValues {
  location: string
  periodFrom: string
  periodTo: string
  financialReporting: string
}

interface FilterCardsProps {
  onFilterChange?: (filters: FilterValues) => void
  showConsolidate?: boolean
}

export const FilterCards: React.FC<FilterCardsProps> = ({ onFilterChange, showConsolidate = false }) => {
  const [searchParams] = useSearchParams()
  const [location, setLocation] = useState('')
  const [periodFrom, setPeriodFrom] = useState('')
  const [periodTo, setPeriodTo] = useState('')
  const [financialReporting, setFinancialReporting] = useState('')
  const [plants, setPlants] = useState<{ name: string }[]>([])
  const [editMode, setEditMode] = useState(false)
  const isInitialMount = useRef(true)
  const lastEmittedFilters = useRef<string>('')
  const consolidateOption = showConsolidate // Direct reference for rendering

  useEffect(() => {
    const cin = localStorage.getItem('cin') || ''
    if (!cin) return
    fetch(`/api/get-plants-for-gl-ledger/${cin}/`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setPlants(data)
      })
      .catch(() => setPlants([]))
  }, [])

  // Initialize state from URL params OR localStorage
  useEffect(() => {
    const qLocation = searchParams.get('location')
    const qPeriodFrom = searchParams.get('periodFrom')
    const qPeriodTo = searchParams.get('periodTo')
    const qFinancial = searchParams.get('financial')

    if (qLocation && qPeriodFrom && qPeriodTo && qFinancial) {
      // Carry over from URL params
      setLocation(qLocation)
      setPeriodFrom(qPeriodFrom)
      setPeriodTo(qPeriodTo)
      setFinancialReporting(qFinancial)
      
      // Sync to localStorage
      localStorage.setItem('selectedLocation', qLocation)
      localStorage.setItem('selectedPeriodFrom', qPeriodFrom)
      localStorage.setItem('selectedPeriodTo', qPeriodTo)
      localStorage.setItem('selectedFinancialReporting', qFinancial)
    } else {
      setLocation(localStorage.getItem('selectedLocation') || '')
      setPeriodFrom(localStorage.getItem('selectedPeriodFrom') || '')
      setPeriodTo(localStorage.getItem('selectedPeriodTo') || '')
      setFinancialReporting(localStorage.getItem('selectedFinancialReporting') || '')
    }
  }, [searchParams])

  // Listen for storage events (to sync with other components updating localStorage)
  useEffect(() => {
    const sync = () => {
      setLocation(localStorage.getItem('selectedLocation') || '')
      setPeriodFrom(localStorage.getItem('selectedPeriodFrom') || '')
      setPeriodTo(localStorage.getItem('selectedPeriodTo') || '')
      setFinancialReporting(localStorage.getItem('selectedFinancialReporting') || '')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Auto-apply when all 4 filters selected (including on mount)
  useEffect(() => {
    if (location && periodFrom && periodTo && financialReporting) {
      setEditMode(true)
      
      const currentFilters = JSON.stringify({ location, periodFrom, periodTo, financialReporting })
      if (onFilterChange && currentFilters !== lastEmittedFilters.current) {
        lastEmittedFilters.current = currentFilters
        onFilterChange({ location, periodFrom, periodTo, financialReporting })
      }
    } else {
      setEditMode(false)
      lastEmittedFilters.current = ''
    }
    if (isInitialMount.current) {
      isInitialMount.current = false
    }
  }, [location, periodFrom, periodTo, financialReporting, onFilterChange])

  const handleEdit = () => {
    setEditMode(false)
  }

  // Show selected filters summary when in edit mode
  if (editMode) {
    return (
      <div className="mb-4 animate-in slide-in-from-top duration-500">
        <div className="flex justify-between items-center mb-2 px-1">
          <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Reporting Context</h2>
          <button onClick={handleEdit} className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 transition-colors">
            ✏️ Change Parameters
          </button>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 transition-all hover:shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider font-bold text-blue-500 mb-1">🏭 Location</span>
              <select
                value={location}
                onChange={e => {
                  const val = e.target.value
                  setLocation(val)
                  localStorage.setItem('selectedLocation', val)
                  if (val === 'Consolidate') {
                    setFinancialReporting('Consolidated')
                    localStorage.setItem('selectedFinancialReporting', 'Consolidated')
                  }
                }}
                className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer text-gray-800 hover:text-blue-600 transition-colors"
              >
                <option value="">-- Select --</option>
                {consolidateOption && <option value="Consolidate">★ Consolidate</option>}
                {plants.map((p, i) => <option key={i} value={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div className="flex flex-col border-l border-gray-100 pl-6">
              <span className="text-[10px] uppercase tracking-wider font-bold text-blue-500 mb-1">📅 Period From</span>
              <input type="date" value={periodFrom} onChange={e => {
                const val = e.target.value
                setPeriodFrom(val)
                localStorage.setItem('selectedPeriodFrom', val)
              }} className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer text-gray-800 hover:text-blue-600 transition-colors" />
            </div>
            <div className="flex flex-col border-l border-gray-100 pl-6">
              <span className="text-[10px] uppercase tracking-wider font-bold text-blue-500 mb-1">📅 Period To</span>
              <input type="date" value={periodTo} onChange={e => {
                const val = e.target.value
                setPeriodTo(val)
                localStorage.setItem('selectedPeriodTo', val)
              }} className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer text-gray-800 hover:text-blue-600 transition-colors" />
            </div>
            <div className="flex flex-col border-l border-gray-100 pl-6">
              <span className="text-[10px] uppercase tracking-wider font-bold text-blue-500 mb-1">📊 Financial</span>
              <select value={financialReporting} onChange={e => {
                const val = e.target.value
                setFinancialReporting(val)
                localStorage.setItem('selectedFinancialReporting', val)
              }} className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer text-gray-800 hover:text-blue-600 transition-colors">
                <option value="">-- Select --</option>
                {(!consolidateOption || location !== 'Consolidate') && <option value="Standalone">Standalone</option>}
                <option value="Consolidated">Consolidated</option>
                {(!consolidateOption || location !== 'Consolidate') && <option value="Cumulative">Cumulative</option>}
              </select>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Initial filter selection cards - CENTERED GATE
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-12 animate-in zoom-in-95 duration-700">
      <div className="text-center mb-16">
        <div className="inline-block px-4 py-1.5 mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 bg-blue-50 rounded-full">
          Reporting Dashboard
        </div>
        <h1 className="text-5xl font-black text-gray-900 mb-6 tracking-tight leading-tight">
          Select Your <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Reporting Context</span>
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto text-lg font-medium leading-relaxed">
          To view the data on this screen, please select the target location, reporting period, and financial type.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl px-6">
        {/* Location Card */}
        <div className="group bg-white rounded-[2rem] shadow-2xl shadow-blue-900/5 border border-gray-100 p-10 hover:shadow-blue-900/10 hover:-translate-y-3 transition-all duration-500">
          <div className="text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner">
              🏭
            </div>
            <h3 className="text-2xl font-extrabold text-gray-800 mb-6">Location</h3>
            <select
              value={location}
              onChange={e => {
                const val = e.target.value
                setLocation(val)
                localStorage.setItem('selectedLocation', val)
                if (val === 'Consolidate') {
                  setFinancialReporting('Consolidated')
                }
              }}
              className="w-full p-5 bg-gray-50 border-2 border-transparent rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-blue-500 focus:ring-0 outline-none cursor-pointer transition-all appearance-none text-center"
            >
              <option value="">Choose One</option>
              {consolidateOption && <option value="Consolidate">★ Consolidate</option>}
              {plants.map((p, i) => <option key={i} value={p.name}>{p.name}</option>)}
            </select>
          </div>
        </div>

        {/* Period From Card */}
        <div className="group bg-white rounded-[2rem] shadow-2xl shadow-emerald-900/5 border border-gray-100 p-10 hover:shadow-emerald-900/10 hover:-translate-y-3 transition-all duration-500">
          <div className="text-center">
            <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-inner">
              📅
            </div>
            <h3 className="text-2xl font-extrabold text-gray-800 mb-6">From Date</h3>
            <input
              type="date"
              value={periodFrom}
              onChange={e => {
                const val = e.target.value
                setPeriodFrom(val)
                localStorage.setItem('selectedPeriodFrom', val)
              }}
              className="w-full p-5 bg-gray-50 border-2 border-transparent rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-emerald-500 focus:ring-0 outline-none cursor-pointer transition-all text-center"
            />
          </div>
        </div>

        {/* Period To Card */}
        <div className="group bg-white rounded-[2rem] shadow-2xl shadow-amber-900/5 border border-gray-100 p-10 hover:shadow-amber-900/10 hover:-translate-y-3 transition-all duration-500">
          <div className="text-center">
            <div className="w-24 h-24 bg-amber-50 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all duration-500 shadow-inner">
              ⏳
            </div>
            <h3 className="text-2xl font-extrabold text-gray-800 mb-6">To Date</h3>
            <input
              type="date"
              value={periodTo}
              onChange={e => {
                const val = e.target.value
                setPeriodTo(val)
                localStorage.setItem('selectedPeriodTo', val)
              }}
              className="w-full p-5 bg-gray-50 border-2 border-transparent rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-amber-500 focus:ring-0 outline-none cursor-pointer transition-all text-center"
            />
          </div>
        </div>

        {/* Financial Reporting Card */}
        <div className="group bg-white rounded-[2rem] shadow-2xl shadow-purple-900/5 border border-gray-100 p-10 hover:shadow-purple-900/10 hover:-translate-y-3 transition-all duration-500">
          <div className="text-center">
            <div className="w-24 h-24 bg-purple-50 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all duration-500 shadow-inner">
              📊
            </div>
            <h3 className="text-2xl font-extrabold text-gray-800 mb-6">Reporting</h3>
            <select
              value={financialReporting}
              onChange={e => {
                const val = e.target.value
                setFinancialReporting(val)
                localStorage.setItem('selectedFinancialReporting', val)
              }}
              className="w-full p-5 bg-gray-50 border-2 border-transparent rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-purple-500 focus:ring-0 outline-none cursor-pointer transition-all appearance-none text-center"
            >
              <option value="">Select Type</option>
              {(!consolidateOption || location !== 'Consolidate') && <option value="Standalone">Standalone</option>}
              <option value="Consolidated">Consolidated</option>
              {(!consolidateOption || location !== 'Consolidate') && <option value="Cumulative">Cumulative</option>}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}