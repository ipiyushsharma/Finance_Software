// Path: src/hooks/useBuildMaster.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'

interface Plant {
  id: number
  name: string
  address: string
}

interface ItemMasterItem {
  id: number
  item_code: string
  item_description: string
  item_type: string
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

const ROWS_PER_PAGE = 20

export const useBuildMaster = () => {
  const [plants, setPlants] = useState<Plant[]>([])
  const [selectedPlant, setSelectedPlant] = useState('')
  const [periodFrom, setPeriodFrom] = useState('')
  const [periodTo, setPeriodTo] = useState('')
  const [financialType, setFinancialType] = useState('year')
  const [customYear, setCustomYear] = useState('')
  const [financialReporting, setFinancialReporting] = useState('')
  const [items, setItems] = useState<BuildItem[]>([])
  const [editMode, setEditMode] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set())
  const [customColumns, setCustomColumns] = useState<string[]>([])
  const [nextId, setNextId] = useState(1)
  const [availableItems, setAvailableItems] = useState<ItemMasterItem[]>([])
  const [dataLoaded, setDataLoaded] = useState(false)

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

  const fetchAvailableItems = async (plantName: string, periodFrom: string, periodTo: string) => {
    try {
      const res = await fetch('http://localhost:8000/api/load-all-item-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plant_name: plantName,
          period_from: periodFrom,
          period_to: periodTo,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setAvailableItems(data.items || [])
        console.log('📦 Available items for FG selection:', data.items?.length || 0)
      }
    } catch (err) {
      console.error('Failed to fetch available items:', err)
    }
  }

  const deleteSelected = useCallback(() => {
    if (selectedItems.size === 0) {
      alert('⚠️ No items selected')
      return
    }
    if (!confirm(`Delete ${selectedItems.size} selected items?`)) return

    setItems(prev => prev.filter(item => !selectedItems.has(item.id)))
    setSelectedItems(new Set())
  }, [selectedItems])

  const saveItems = useCallback(() => {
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
      items: items.map(item => {
        const payloadItem: any = {
          fg_item_code: item.fg_item_code,
          fg_desc: item.fg_desc,
          rm_component_item_code: item.rm_component_item_code,
          rm_component_desc: item.rm_component_desc,
          bom_level: item.bom_level,
          parent_assembly_code: item.parent_assembly_code,
          item_uom: item.item_uom,
          gross_std_qty_required: item.gross_std_qty_required,
          scrap_percent_qty: item.scrap_percent_qty,
          net_std_qty_required: item.net_std_qty_required,
          item_unit_rate_price: item.item_unit_rate_price,
          total_item_cost: item.total_item_cost,
          effective_from: item.effective_from,
          effective_to: item.effective_to,
          supplier_code: item.supplier_code,
          customer_code: item.customer_code,
          remarks: item.remarks,
          custom_values: {},
        }

        customColumns.forEach((_, idx) => {
          const key = `custom_${idx}`
          if (item[key] !== undefined) payloadItem.custom_values[key] = item[key]
        })

        return payloadItem
      }),
    }

    console.log('📤 Saving build master items:', payload)

    fetch('http://localhost:8000/api/save-build-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async r => {
        const data = await r.json()
        if (!r.ok) throw new Error(data.error || 'Save failed')
        return data
      })
      .then(data => {
        console.log('✅ Save successful:', data.message)
        alert(`✅ ${data.message || 'Build master saved successfully!'}`)
        setEditMode(false)
      })
      .catch(err => {
        console.error('❌ Save failed:', err)
        alert('❌ Save failed: ' + err.message)
      })
  }, [items, selectedPlant, periodFrom, periodTo, financialType, customYear, financialReporting, customColumns])

  const loadPlantData = useCallback(() => {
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

    fetch('http://localhost:8000/api/load-build-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async r => {
        const data = await r.json()
        if (!r.ok) throw new Error(data.error || 'Load failed')
        return data
      })
      .then(data => {
        console.log('✅ Loaded', data.items?.length || 0, 'build items')
        if (data.custom_columns && Array.isArray(data.custom_columns)) {
          setCustomColumns(data.custom_columns.map((c: any) => c.name || c))
        }
        setItems(data.items || [])
        setCurrentPage(1)
        setSelectedItems(new Set())
        fetchAvailableItems(selectedPlant, periodFrom, periodTo)
        setDataLoaded(true)
      })
      .catch(err => {
        console.error('❌ Load failed:', err)
      })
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
    availableItems,
    dataLoaded,
  }
}

