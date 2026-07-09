// Path: src/hooks/useCycleTime.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'

interface Plant {
  id: number
  name: string
  address: string
}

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

const ROWS_PER_PAGE = 20

export const useCycleTime = () => {
  const [plants, setPlants] = useState<Plant[]>([])
  const [selectedPlant, setSelectedPlant] = useState('')
  const [periodFrom, setPeriodFrom] = useState('')
  const [periodTo, setPeriodTo] = useState('')
  const [financialType, setFinancialType] = useState('year')
  const [customYear, setCustomYear] = useState('')
  const [financialReporting, setFinancialReporting] = useState('')
  const [items, setItems] = useState<CycleTimeItem[]>([])
  const [editMode, setEditMode] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set())
  const [customColumns, setCustomColumns] = useState<string[]>([])
  const [nextId, setNextId] = useState(1)

  useEffect(() => {
    const cin = localStorage.getItem('cin')
    if (!cin) return

    const fetchPlants = async () => {
      try {
        const res = await fetch(`http://localhost:8000/users/user-plants/${cin}`)
        if (res.ok) {
          const data = await res.json()
          setPlants(data)
        }
      } catch (err) {
        console.error('Failed to fetch plants:', err)
      }
    }
    fetchPlants()
  }, [])

  const toggleItemSelection = useCallback((id: number) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }, [])

  const selectAll = useCallback(() => {
    const pageData = items.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)
    setSelectedItems(new Set(pageData.map(item => item.id)))
  }, [items, currentPage])

  const deselectAll = useCallback(() => {
    setSelectedItems(new Set())
  }, [])

  const deleteSelected = useCallback(() => {
    if (selectedItems.size === 0) {
      alert('⚠️ No items selected')
      return
    }
    if (!confirm(`Delete ${selectedItems.size} selected items?`)) return

    setItems(prev => prev.filter(item => !selectedItems.has(item.id)))
    setSelectedItems(new Set())
  }, [selectedItems])

  const saveItems = useCallback(async () => {
    if (items.length === 0) {
      alert('⚠️ No items to save')
      return
    }
    if (!selectedPlant) return alert('⚠️ Please select a Plant Location')
    if (!periodFrom) return alert('⚠️ Please select Period From date')
    if (!periodTo) return alert('⚠️ Please select Period To date')
    if (!financialType) return alert('⚠️ Please select Financial Year type')
    if (!financialReporting) return alert('⚠️ Please select Financial Reporting type (Standalone/Consolidated/Cumulative)')

    const customColumnsData = customColumns.map((col, idx) => ({
      index: idx,
      name: col,
      key: `custom_${idx}`,
    }))

    const payload = {
      plant_name: selectedPlant,
      period_from: periodFrom,
      period_to: periodTo,
      financial_type: financialType,
      custom_year: customYear,
      financial_reporting: financialReporting,
      custom_columns: customColumnsData,
      items: items.map(item => ({
        ...item,
        custom_data: {
          plant: selectedPlant,
          period_from: periodFrom,
          period_to: periodTo,
          financial_type: financialType,
          custom_year: customYear,
          financial_reporting: financialReporting,
          custom_columns: customColumns,
        },
      })),
    }

    console.log('📤 Saving cycle time items:', payload)

    try {
      const r = await fetch('http://localhost:8000/api/save-cycle-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Save failed')

      console.log('✅ Save successful:', data.message)
      alert(`✅ ${data.message || 'Cycle time saved successfully!'}`)
      setEditMode(false)
    } catch (err: any) {
      console.error('❌ Save failed:', err)
      alert('❌ Save failed: ' + err.message)
    }
  }, [items, selectedPlant, periodFrom, periodTo, financialType, customYear, financialReporting, customColumns])

  const loadPlantData = useCallback(async () => {
    if (!selectedPlant) return alert('⚠️ Please select a Plant Location')
    if (!periodFrom) return alert('⚠️ Please select Period From date')
    if (!periodTo) return alert('⚠️ Please select Period To date')
    if (!financialType) return alert('⚠️ Please select Financial Year type')
    if (!financialReporting) return alert('⚠️ Please select Financial Reporting type (Standalone/Consolidated/Cumulative)')

    const payload = {
      plant_name: selectedPlant,
      period_from: periodFrom,
      period_to: periodTo,
      financial_type: financialType,
      custom_year: customYear,
      financial_reporting: financialReporting,
    }

    try {
      const res = await fetch('http://localhost:8000/api/load-cycle-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Load failed')
      }
      const data = await res.json()
      console.log('✅ Loaded', data.items?.length || 0, 'cycle time items')

      if (data.custom_columns && Array.isArray(data.custom_columns)) {
        setCustomColumns(data.custom_columns.map((c: any) => c.name || c))
      }

      setItems(data.items || [])
      setCurrentPage(1)
      setSelectedItems(new Set())
    } catch (err) {
      console.error('❌ Load failed:', err)
    }
  }, [selectedPlant, periodFrom, periodTo, financialType, customYear, financialReporting])

  const addColumn = useCallback(
    (name: string) => {
      if (customColumns.includes(name)) {
        alert('⚠️ Column already exists')
        return
      }
      setCustomColumns(prev => [...prev, name])
      setItems(prev => prev.map(item => ({ ...item, [`custom_${customColumns.length}`]: '' })))
    },
    [customColumns]
  )

  const removeColumn = useCallback((index: number) => {
    setCustomColumns(prev => prev.filter((_, i) => i !== index))
    setItems(prev =>
      prev.map(item => {
        const newItem = { ...item }
        delete newItem[`custom_${index}`]
        return newItem
      })
    )
  }, [])

  return {
    plants,
    selectedPlant,
    setSelectedPlant,
    periodFrom,
    setPeriodFrom,
    periodTo,
    setPeriodTo,
    financialType,
    setFinancialType,
    customYear,
    setCustomYear,
    financialReporting,
    setFinancialReporting,
    items,
    setItems,
    editMode,
    setEditMode,
    currentPage,
    totalPages: Math.max(1, Math.ceil(items.length / ROWS_PER_PAGE)),
    setCurrentPage,
    ROWS_PER_PAGE,
    selectedItems,
    toggleItemSelection,
    selectAll,
    deselectAll,
    deleteSelected,
    saveItems,
    loadPlantData,
    addColumn,
    removeColumn,
    customColumns,
    nextId,
  }
}

