// Path: src/hooks/useUtility.ts
// ============================================================

import { useState, useEffect, useCallback } from 'react'
import { v4 as uuid } from 'uuid'
import type {
  UtilityType, UtilityData, UtilityRow,
  TransferRow, TransferSection, TopInfoRow, CustomUtility,
} from '../types/utility'
import { fetchUtility, saveUtility } from '../services/utility'
import { getTopInfoConfig } from '../utils/utilityConfig'

interface DashboardInfo {
  location:            string
  period:              string
  financial_reporting: string
}

const makeDefaultRow = (s_no: number, particular: string): UtilityRow => ({
  s_no, particular, qty: '', per_unit: '', value: '',
})

const makeDefaultTransfers = (): TransferSection[] => [
  { section_no: 12, title: 'Power cost transferred to Production Line', rows: [] },
  {
    section_no: 13,
    title: 'Power cost transferred Other Utilities',
    rows: [
      { id: uuid(), label: 'Boiler',         qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'Air compressor', qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'Cooling tower',  qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'WTP',            qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'ETP',            qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'STP',            qty: '', per_unit: '', value: '' },
    ],
  },
  { section_no: 14, title: 'Power cost transferred Other cost center', rows: [] },
]

const COMMON_ROWS: UtilityRow[] = [
  { s_no: 1, particular: 'Direct material usages for power (HSD, Fuel Etc.)', qty: '', per_unit: '', value: '' },
  { s_no: 2, particular: 'Direct employee cost',                               qty: '', per_unit: '', value: '' },
  { s_no: 3, particular: 'Consumables & spares',                               qty: '', per_unit: '', value: '' },
  { s_no: 4, particular: 'Depreciation',                                       qty: '', per_unit: '', value: '' },
  { s_no: 5, particular: 'Repair & maintenance',                               qty: '', per_unit: '', value: '' },
  { s_no: 6, particular: 'Depreciation on gas pipelines',                      qty: '', per_unit: '', value: '' },
  { s_no: 7, particular: 'Indirect employee cost',                             qty: '', per_unit: '', value: '' },
  { s_no: 8, particular: 'Other indirect overheads related to power',          qty: '', per_unit: '', value: '' },
]

export const useUtility = () => {
  const cin = localStorage.getItem('cin') || ''

  const [selectedUtility, setSelectedUtility] = useState<UtilityType>('Power & Fuel')
  const [customUtilities, setCustomUtilities] = useState<CustomUtility[]>([])
  const [showAddModal,    setShowAddModal]    = useState(false)
  const [topInfo,         setTopInfo]         = useState<TopInfoRow[]>([])
  const [rows,            setRows]            = useState<UtilityRow[]>([])
  const [row10,           setRow10]           = useState<UtilityRow>(
    makeDefaultRow(10, 'Cost of electricity purchased (JVVNL)')
  )
  const [transfers,       setTransfers]       = useState<TransferSection[]>([])
  const [dashboardInfo,   setDashboardInfo]   = useState<DashboardInfo>({
    location: '-', period: '-', financial_reporting: '-',
  })
  const [loading,    setLoading]    = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [error,      setError]      = useState('')

  // ── Dashboard info fetch ───────────────────────────────────
  useEffect(() => {
    fetch(`/users/get-dashboard-selections/${cin}/`)
      .then(r => r.json())
      .then(d => {
        setDashboardInfo({
          location:            d.location || '-',
          period:              d.period_from && d.period_to
                               ? `${d.period_from} to ${d.period_to}`
                               : '-',
          financial_reporting: d.financial_reporting || '-',
        })
      })
      .catch(() => {})
  }, [cin])

  // ── Load utility data ──────────────────────────────────────
  const loadUtility = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      // Pehle check karo — custom utility hai?
      const custom = customUtilities.find(u => u.name === selectedUtility)

      if (custom) {
        // Custom utility — DB se fetch karo, nahi mila toh custom topInfo use karo
        const data = await fetchUtility(cin, selectedUtility)
        if (data) {
          setTopInfo(data.top_info)
          setRows(data.rows_data.rows)
          setRow10(data.rows_data.row_10)
          setTransfers(data.transfers)
        } else {
          setTopInfo(custom.topInfo)
          setRows(COMMON_ROWS)
          setRow10(makeDefaultRow(10, 'Cost purchased'))
          setTransfers(makeDefaultTransfers())
        }
      } else {
        // Fixed utility — existing config se
        const config = getTopInfoConfig(selectedUtility)
        const data   = await fetchUtility(cin, selectedUtility)
        if (data) {
          setTopInfo(data.top_info)
          setRows(data.rows_data.rows)
          setRow10(data.rows_data.row_10)
          setTransfers(data.transfers)
        } else {
          setTopInfo(config.topInfo)
          setRows(config.defaultRows)
          setRow10(makeDefaultRow(10, config.row10Label))
          setTransfers(config.defaultTransfers)
        }
      }
    } catch {
      const config = getTopInfoConfig(selectedUtility)
      setTopInfo(config.topInfo)
      setRows(config.defaultRows)
      setRow10(makeDefaultRow(10, config.row10Label))
      setTransfers(makeDefaultTransfers())
      setError('Failed to load utility data')
    } finally {
      setLoading(false)
    }
  }, [selectedUtility, cin, customUtilities])

  useEffect(() => {
    loadUtility()
  }, [loadUtility])

  // ── Custom utility add ─────────────────────────────────────
  const addCustomUtility = (name: string, topInfoRows: TopInfoRow[]) => {
    const trimmed = name.trim()
    if (!trimmed) return

    const newUtility: CustomUtility = {
      name:    trimmed,
      topInfo: topInfoRows,
    }

    setCustomUtilities(prev => [...prev, newUtility])
    setShowAddModal(false)

    // Nai utility select karo — loadUtility automatically chalega
    setSelectedUtility(trimmed)
  }

  // ── Calculations ───────────────────────────────────────────
  const row9Value = rows
    .filter(r => r.s_no >= 1 && r.s_no <= 7)
    .reduce((sum, r) => sum + (parseFloat(r.value) || 0), 0)

  const row11Value = row9Value + (parseFloat(row10.value) || 0)

  // ── Row updates ────────────────────────────────────────────
  const updateRow = (s_no: number, field: keyof UtilityRow, value: string) => {
    setRows(prev => prev.map(r => r.s_no === s_no ? { ...r, [field]: value } : r))
  }

  const updateRow10 = (field: keyof UtilityRow, value: string) => {
    setRow10(prev => ({ ...prev, [field]: value }))
  }

  const updateTopInfo = (index: number, value: string) => {
    setTopInfo(prev => prev.map((item, i) => i === index ? { ...item, value } : item))
  }

  // ── Transfer row CRUD ──────────────────────────────────────
  const addTransferRow = (section_no: 12 | 13 | 14) => {
    setTransfers(prev => prev.map(sec =>
      sec.section_no === section_no
        ? { ...sec, rows: [...sec.rows, { id: uuid(), label: '', qty: '', per_unit: '', value: '' }] }
        : sec
    ))
  }

  const deleteTransferRow = (section_no: 12 | 13 | 14, id: string) => {
    setTransfers(prev => prev.map(sec =>
      sec.section_no === section_no
        ? { ...sec, rows: sec.rows.filter(r => r.id !== id) }
        : sec
    ))
  }

  const updateTransferRow = (
    section_no: 12 | 13 | 14,
    id: string,
    field: keyof TransferRow,
    value: string
  ) => {
    setTransfers(prev => prev.map(sec =>
      sec.section_no === section_no
        ? { ...sec, rows: sec.rows.map(r => r.id === id ? { ...r, [field]: value } : r) }
        : sec
    ))
  }

  // ── Save ───────────────────────────────────────────────────
  const saveAll = async () => {
    setLoading(true)
    setError('')
    setSuccessMsg('')
    try {
      const payload: UtilityData = {
        cin,
        utility_type: selectedUtility,
        top_info:     topInfo,
        rows_data:    { rows, row_10: row10 },
        transfers,
        location:            dashboardInfo.location !== '-' ? dashboardInfo.location : undefined,
        period_from:         dashboardInfo.period !== '-' ? dashboardInfo.period.split(' to ')[0] : undefined,
        period_to:           dashboardInfo.period !== '-' ? dashboardInfo.period.split(' to ')[1] : undefined,
        financial_reporting: dashboardInfo.financial_reporting !== '-' ? dashboardInfo.financial_reporting : undefined,
      }
      const res = await saveUtility(payload)
      if (res.error) {
        setError(res.error)
      } else {
        setSuccessMsg('Utility data saved successfully!')
        setTimeout(() => setSuccessMsg(''), 3000)
      }
    } catch {
      setError('Failed to save utility data')
    } finally {
      setLoading(false)
    }
  }

  return {
    cin, selectedUtility, setSelectedUtility,
    customUtilities, showAddModal, setShowAddModal, addCustomUtility,
    topInfo, updateTopInfo,
    rows, updateRow,
    row10, updateRow10,
    row9Value, row11Value,
    transfers,
    addTransferRow, deleteTransferRow, updateTransferRow,
    dashboardInfo, loading, successMsg, error,
    saveAll,
  }
}