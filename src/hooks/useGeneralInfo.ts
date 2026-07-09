// Path: src/hooks/useGeneralInfo.ts
// ============================================================

import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import type {
  GeneralInfoFormData,
  Director,
  Plant,
  FinancialReportingType,
  StandaloneSubtype,
} from '../types/generalInfo'
import {
  initialFormData,
  createEmptyDirector,
  createEmptyPlant,
} from '../utils/generalInfoHelpers'

export const useGeneralInfo = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<GeneralInfoFormData>(() => {
    // CIN localStorage se auto-populate
    const cin = (() => { try { return localStorage.getItem('cin') || '' } catch { return '' } })()
    return { ...initialFormData, company: { ...initialFormData.company, cin } }
  })

  const [prefillLoading, setPrefillLoading] = useState(false)
  const [prefillMsg, setPrefillMsg] = useState('')

  // ── Generic section updater ──────────────────────────────
  const updateSection = useCallback(
    <K extends keyof GeneralInfoFormData>(
      section: K,
      field: keyof GeneralInfoFormData[K],
      value: string
    ) => {
      setFormData((prev: GeneralInfoFormData) => ({
        ...prev,
        [section]: {
          ...(prev[section] as object),
          [field]: value,
        },
      }))
    },
    []
  )

  // ── Director helpers ─────────────────────────────────────
  const addDirector = useCallback(() => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      directors: [...prev.directors, createEmptyDirector()],
    }))
  }, [])

  const updateDirector = useCallback(
    (id: string, field: keyof Omit<Director, 'id'>, value: string) => {
      setFormData((prev: GeneralInfoFormData) => ({
        ...prev,
        directors: prev.directors.map((d: Director) =>
          d.id === id ? { ...d, [field]: value } : d
        ),
      }))
    },
    []
  )

  const deleteDirector = useCallback((id: string) => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      directors: prev.directors.filter((d: Director) => d.id !== id),
    }))
  }, [])

  // ── Plant helpers ────────────────────────────────────────
  const addPlant = useCallback(() => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      plants: [...prev.plants, createEmptyPlant()],
    }))
  }, [])

  const updatePlant = useCallback(
    (id: string, field: keyof Omit<Plant, 'id' | 'cost_auditor'>, value: string) => {
      setFormData((prev: GeneralInfoFormData) => ({
        ...prev,
        plants: prev.plants.map((p: Plant) =>
          p.id === id ? { ...p, [field]: value } : p
        ),
      }))
    },
    []
  )

  const updatePlantCostAuditor = useCallback(
    (id: string, field: keyof Plant['cost_auditor'], value: string) => {
      setFormData((prev: GeneralInfoFormData) => ({
        ...prev,
        plants: prev.plants.map((p: Plant) =>
          p.id === id
            ? { ...p, cost_auditor: { ...p.cost_auditor, [field]: value } }
            : p
        ),
      }))
    },
    []
  )

  const deletePlant = useCallback((id: string) => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      plants: prev.plants.filter((p: Plant) => p.id !== id),
    }))
  }, [])

  // ── Financial Reporting helpers ──────────────────────────
  const setFinancialType = useCallback((type: FinancialReportingType) => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      financial_reporting: { type, subtype: '', from: '', to: '' },
    }))
  }, [])

  const setFinancialSubtype = useCallback((subtype: StandaloneSubtype) => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      financial_reporting: { ...prev.financial_reporting, subtype },
    }))
  }, [])

  const setFinancialDateRange = useCallback((from: string, to: string) => {
    setFormData((prev: GeneralInfoFormData) => ({
      ...prev,
      financial_reporting: { ...prev.financial_reporting, from, to },
    }))
  }, [])

  // ── Prefill from API ─────────────────────────────────────
  const prefillFromCIN = useCallback(async (cin: string) => {
    if (!cin.trim()) { setPrefillMsg('Please enter CIN first.'); return }

    setPrefillLoading(true)
    setPrefillMsg('')

    try {
      const res = await fetch(`http://localhost:8000/users/company-info/${cin.trim()}/`)
      const data = await res.json()

      if (!res.ok || data.error === 'Company not found' || data.message === 'Company not found') {
        setPrefillMsg('No data found for this CIN.')
        setPrefillLoading(false)
        return
      }

      // Populate form — jo mile vo fill karo, jo na mile blank rahega
      setFormData(prev => ({
        ...prev,
        company: {
          cin: cin,
          name: data.name || prev.company.name,
          address: data.address || prev.company.address,
          email: data.email || prev.company.email,
          corporate_address: data.corporate_address || prev.company.corporate_address,
          registered_address: data.registered_address || prev.company.registered_address,
          pan: data.pan || prev.company.pan,
        },
        reporting: {
          reporting_period_from: data.reporting_period_from || prev.reporting.reporting_period_from,
          reporting_period_to: data.reporting_period_to || prev.reporting.reporting_period_to,
          head_of_costing_dept: data.head_of_costing_dept || prev.reporting.head_of_costing_dept,
          covered_under_cost_audit: data.covered_under_cost_audit || prev.reporting.covered_under_cost_audit,
          covered_under_cost_records: data.covered_under_cost_records || prev.reporting.covered_under_cost_records,
          date_of_board_meeting: data.date_of_board_meeting || prev.reporting.date_of_board_meeting,
        },
        currency: {
          reporting_currency: data.reporting_currency || prev.currency.reporting_currency,
          round_off_level: data.round_off_level || prev.currency.round_off_level,
        },
        contact: {
          phone_no: data.phone_no || prev.contact.phone_no,
          telephone: data.telephone || prev.contact.telephone,
          website: data.website || prev.contact.website,
          contact_email: data.contact_email || prev.contact.contact_email,
          emergency_contact: data.emergency_contact || prev.contact.emergency_contact,
          remarks: data.remarks || prev.contact.remarks,
        },
        financial_reporting: data.financial_reporting?.type
          ? {
              type: data.financial_reporting.type || '',
              subtype: data.financial_reporting.subtype || '',
              from: data.financial_reporting.from || '',
              to: data.financial_reporting.to || '',
            }
          : prev.financial_reporting,
        // Directors
        directors: data.directors?.length > 0
          ? data.directors.map((d: { name: string; designation: string; din_no: string }, i: number) => ({
              id: String(i),
              name: d.name || '',
              designation: d.designation || '',
              din_no: d.din_no || '',
            }))
          : prev.directors,
        // Plants
        plants: data.plants?.length > 0
          ? data.plants.map((p: Record<string, string>, i: number) => ({
              id: String(i),
              name: p.name || '',
              plant_code: p.plant_code || '',
              address: p.address || '',
              business_sector: p.business_sector || 'Manufacturing',
              plant_head_name: p.plant_head_name || '',
              cost_auditor: {
                name: p.cost_auditor_name || '',
                frn_no: p.cost_auditor_frn || '',
                signing_partner: p.cost_auditor_signing_partner || '',
                membership_no: p.cost_auditor_membership || '',
              },
              covered_under_cost_audit: p.covered_under_cost_audit || 'No',
              covered_under_cost_records: p.covered_under_cost_records || 'No',
              gstin: p.gstin || '',
            }))
          : prev.plants,
      }))

      setPrefillMsg('✅ Data loaded successfully!')
    } catch {
      setPrefillMsg('❌ Network error. Please try again.')
    } finally {
      setPrefillLoading(false)
      setTimeout(() => setPrefillMsg(''), 3000)
    }
  }, [])

  // ── Save ─────────────────────────────────────────────────
  const saveAll = useCallback(async () => {
    const cin = formData.company.cin
    if (!cin) { alert('CIN is required to save data.'); return }

    try {
      const payload = {
        cin,
        name: formData.company.name,
        address: formData.company.address,
        email: formData.company.email,
        corporate_address: formData.company.corporate_address,
        registered_address: formData.company.registered_address,
        pan: formData.company.pan,
        reporting_period_from: formData.reporting.reporting_period_from || null,
        reporting_period_to: formData.reporting.reporting_period_to || null,
        head_of_costing_dept: formData.reporting.head_of_costing_dept,
        covered_under_cost_audit: formData.reporting.covered_under_cost_audit || 'No',
        covered_under_cost_records: formData.reporting.covered_under_cost_records || 'No',
        date_of_board_meeting: formData.reporting.date_of_board_meeting || null,
        reporting_currency: formData.currency.reporting_currency,
        round_off_level: formData.currency.round_off_level,
        phone_no: formData.contact.phone_no,
        telephone: formData.contact.telephone,
        website: formData.contact.website,
        contact_email: formData.contact.contact_email,
        emergency_contact: formData.contact.emergency_contact,
        remarks: formData.contact.remarks,
        financial_reporting: formData.financial_reporting,
        directors: formData.directors.map(d => ({
          name: d.name,
          designation: d.designation,
          din_no: d.din_no,
        })),
        plants: formData.plants.map(p => ({
          name: p.name,
          plant_code: p.plant_code,
          address: p.address,
          business_sector: p.business_sector,
          plant_head_name: p.plant_head_name,
          cost_auditor_name: p.cost_auditor.name,
          cost_auditor_frn: p.cost_auditor.frn_no,
          cost_auditor_signing_partner: p.cost_auditor.signing_partner,
          cost_auditor_membership: p.cost_auditor.membership_no,
          covered_under_cost_audit: p.covered_under_cost_audit,
          covered_under_cost_records: p.covered_under_cost_records,
          gstin: p.gstin,
        })),
      }

      const res = await fetch('/users/save-company-info/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (res.ok && data.message) {
        alert('✅ Data saved successfully!')
        navigate('/')
      } else {
        alert('❌ Error: ' + (data.error || 'Save failed'))
      }
    } catch {
      alert('❌ Network error. Please check if backend is running.')
    }
  }, [formData])

  return {
    formData,
    updateSection,
    addDirector, updateDirector, deleteDirector,
    addPlant, updatePlant, updatePlantCostAuditor, deletePlant,
    setFinancialType, setFinancialSubtype, setFinancialDateRange,
    prefillFromCIN, prefillLoading, prefillMsg,
    saveAll,
  }
}