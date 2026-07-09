// Path: src/hooks/useItemMaster.ts
// ============================================================

import { useState, useCallback, useEffect } from 'react'

interface Plant {
  id: number
  name: string
  address: string
}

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

const ROWS_PER_PAGE = 20

export const useItemMaster = () => {
  const getSaved = (key: string, def: any) => {
    const saved = localStorage.getItem(`item_master_${key}`)
    if (saved === null) return def
    try {
      return JSON.parse(saved)
    } catch {
      return saved
    }
  }

  const saveLocally = (key: string, val: any) => {
    try {
      localStorage.setItem(`item_master_${key}`, JSON.stringify(val))
    } catch (err) {
      if (err instanceof Error && err.name === 'QuotaExceededError') {
        console.warn('⚠️ LocalStorage full, skipping persistence for:', key)
      }
    }
  }

  const [plants, setPlants] = useState<Plant[]>([])
  const [selectedPlant, setSelectedPlant] = useState<string>(() => getSaved('selectedPlant', ''))
  const [periodFrom, setPeriodFrom] = useState<string>(() => getSaved('periodFrom', ''))
  const [periodTo, setPeriodTo] = useState<string>(() => getSaved('periodTo', ''))
  const [financialType, setFinancialType] = useState<string>(() => getSaved('financialType', 'year'))
  const [customYear, setCustomYear] = useState<string>(() => getSaved('customYear', ''))
  const [financialReporting, setFinancialReporting] = useState<string>(() => getSaved('financialReporting', ''))

  const [items, setItems] = useState<Item[]>([])
  const [editMode, setEditMode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(() => getSaved('currentPage', 1))
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set())
  const [customColumns, setCustomColumns] = useState<string[]>(() => getSaved('customColumns', []))
  const [nextId, setNextId] = useState(() => getSaved('nextId', 1))

  useEffect(() => {
    saveLocally('selectedPlant', selectedPlant)
  }, [selectedPlant])
  useEffect(() => {
    saveLocally('periodFrom', periodFrom)
  }, [periodFrom])
  useEffect(() => {
    saveLocally('periodTo', periodTo)
  }, [periodTo])
  useEffect(() => {
    saveLocally('financialType', financialType)
  }, [financialType])
  useEffect(() => {
    saveLocally('customYear', customYear)
  }, [customYear])
  useEffect(() => {
    saveLocally('financialReporting', financialReporting)
  }, [financialReporting])
  useEffect(() => {
    saveLocally('customColumns', customColumns)
  }, [customColumns])
  useEffect(() => {
    saveLocally('nextId', nextId)
  }, [nextId])
  useEffect(() => {
    saveLocally('currentPage', currentPage)
  }, [currentPage])

  useEffect(() => {
    const cin = localStorage.getItem('cin')
    if (!cin) return

    const fetchPlants = async () => {
      try {
        const res = await fetch(`http://localhost:8000/users/plants/${cin}`)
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

  useEffect(() => {
    localStorage.removeItem('item_master_items')
  }, [])

  useEffect(() => {
    if (selectedPlant && periodFrom && periodTo && items.length === 0 && !isLoading) {
      loadPlantData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlant, periodFrom, periodTo])

  const toggleItemSelection = useCallback((id: number) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }, [])

  const selectAll = useCallback(() => {
    const start = (currentPage - 1) * ROWS_PER_PAGE
    const end = start + ROWS_PER_PAGE
    const pageItems = items.slice(start, end)
    setSelectedItems(new Set(pageItems.map(item => item.id)))
  }, [items, currentPage])

  const deselectAll = useCallback(() => {
    setSelectedItems(new Set())
  }, [])

  const loadPlantData = useCallback(async () => {
    if (!selectedPlant || !periodFrom || !periodTo) {
      alert('⚠️ Please select Plant and Period first')
      return
    }

    if (items.length > 0) {
      if (
        !confirm(
          '⚠️ You have data in the table. Loading from database will REPLACE your current table. Do you want to proceed?'
        )
      ) {
        return
      }
    }

    setIsLoading(true)
    try {
      const res = await fetch('http://localhost:8000/api/load-item-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plant_name: selectedPlant,
          period_from: periodFrom,
          period_to: periodTo,
          financial_type: financialType,
          financial_reporting: financialReporting,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setItems(data.items || [])
        if (data.custom_columns) {
          setCustomColumns(data.custom_columns.map((c: any) => c.name || c))
        }
        setCurrentPage(1)
        setSelectedItems(new Set())
        alert(`✅ Found ${data.items?.length || 0} items for ${selectedPlant}`)
      } else {
        const err = await res.json()
        console.error('Load failed:', err)
        alert('❌ Load failed: ' + (err.error || 'Check console'))
      }
    } catch (err: any) {
      console.error('Load error:', err)
      alert('❌ Load error: ' + err.message)
    } finally {
      setIsLoading(false)
    }
  }, [selectedPlant, periodFrom, periodTo, financialType, financialReporting, items.length])

  const addColumn = useCallback(
    (name: string) => {
      if (!name) return
      if (customColumns.includes(name)) {
        alert('Column already exists')
        return
      }
      setCustomColumns(prev => [...prev, name])
    },
    [customColumns]
  )

  const removeColumn = useCallback((index: number) => {
    if (!confirm('Remove this custom column?')) return
    setCustomColumns(prev => prev.filter((_, i) => i !== index))
  }, [])

  const addItems = (newItems: Item[]) => {
    setItems(prev => [...prev, ...newItems])
    setNextId((prev: number) => prev + newItems.length)
  }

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
    addItems,
    editMode,
    setEditMode,
    currentPage,
    totalPages: Math.max(1, Math.ceil(items.length / ROWS_PER_PAGE)),
    setCurrentPage,
    ROWS_PER_PAGE,
    selectedItems,
    setSelectedItems,
    toggleItemSelection,
    selectAll,
    deselectAll,
    loadPlantData,
    addColumn,
    removeColumn,
    customColumns,
    nextId,
    isLoading,
    setIsLoading,
  }
}

