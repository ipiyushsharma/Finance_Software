// Path: src/hooks/usePNL.ts
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react'
import type { PNLFormData, PNLValues } from '../types/pnl'
import { getFinancialYear } from '../utils/balanceSheetHelpers'
import { computePNLFromGL } from '../utils/pnlHelpers'

const getLoc = (key: string, fallback = '') => {
  try { return localStorage.getItem(key) || fallback } catch { return fallback }
}

export const usePNL = () => {
  // ── Form state ───────────────────────────────────────────
  const [form, setForm] = useState<PNLFormData>(() => {
    const fy = getFinancialYear()
    return {
      company_name: getLoc('company_name') || getLoc('selectedCompany') || '',
      consolidate: '',
      plant: '',
      plantAddress: '',
      financialYearFrom: fy.from,
      financialYearTo: fy.to,
      periodFrom: '',
      periodTo: '',
      remarks: '',
    }
  })

  // ── PNL values (curr = col7, prev = col8) ────────────────
  const [currValues, setCurrValues] = useState<PNLValues>({})
  const [prevValues, setPrevValues] = useState<PNLValues>({})
  const [loading, setLoading] = useState(false)

  // ── Plants list for consolidate mode ─────────────────────
  const [plants, setPlants] = useState<{ name: string }[]>([])
  const plantsFetched = useRef(false)

  // ── Fetch plants list ────────────────────────────────────
  useEffect(() => {
    if (plantsFetched.current) return
    const cin = getLoc('cin')
    if (!cin) return

    fetch(`/api/get-plants-for-gl-ledger/${cin}/`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setPlants(data)
      })
      .catch(() => setPlants([]))
    
    plantsFetched.current = true
  }, [])

  // ── Fetch company name from database ─────────────────────
  useEffect(() => {
    const cin = getLoc('cin')
    if (!cin) return

    const fetchCompanyName = async () => {
      try {
        const response = await fetch(`/users/company-info/${cin}/`)
        if (!response.ok) throw new Error('Failed to fetch company info')
        
        const data = await response.json()
        if (data && data.name && data.name !== form.company_name) {
          setForm(prev => ({ ...prev, company_name: data.name }))
        }
      } catch (err) {
        console.error('Error fetching company name:', err)
      }
    }

    fetchCompanyName()
  }, [])

  // ── Load plant address ───────────────────────────────────
  useEffect(() => {
    const cin = getLoc('cin')
    const location = form.plant
    if (!cin || !location || location === 'Consolidate') return

    const ctrl = new AbortController()
    fetch(`/api/get-plants-for-gl-ledger/${cin}/`, { signal: ctrl.signal })
      .then(r => r.json())
      .then((plantsData: { name: string; address: string }[]) => {
        const found = plantsData.find(p => p.name === location)
        if (found) setForm(prev => ({ ...prev, plantAddress: found.address }))
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [form.plant])

  // ── Fetch PNL data based on filters ────────────────
  useEffect(() => {
    const loc = form.plant
    const pFrom = form.periodFrom
    const pTo = form.periodTo
    const fin = form.consolidate

    if (!loc || !pFrom || !pTo || !fin) {
      setCurrValues({})
      setPrevValues({})
      return
    }

    const fetchAndCompute = async () => {
      setLoading(true)
      try {
        // Check if consolidate mode
        if (loc === 'Consolidate') {
          console.log('[PNL] Consolidate mode - fetching from all plants:', plants.length)
          
          // Fetch data from all plants in parallel
          const plantNames = plants.map(p => p.name)
          const allRows: string[][] = []
          
          const fetchPromises = plantNames.map(async (plantName) => {
            try {
              // Pass the original selected period dates - backend will calculate FY from these
              const glParams = new URLSearchParams({
                location: plantName,
                period_from: pFrom,
                period_to: pTo,
                financial_reporting: 'Standalone', // Use Standalone for consolidate
              })
              
              console.log(`[PNL] Fetching data for plant: ${plantName}`)
              
              const glResponse = await fetch(`/api/get-gl-ledger-data?${glParams}`)
              const glJson = await glResponse.json()
              
              if (Array.isArray(glJson) && glJson.length > 0) {
                const rows = glJson.map((item: Record<string, string>) => [
                  item.gl_code, item.gl_description,
                  item.head1, item.head2, item.head3, item.head4, item.head5,
                  item.amount, item.amount1,
                ])
                allRows.push(...rows)
                console.log(`[PNL] Fetched ${rows.length} rows from ${plantName}`)
              }
            } catch (err) {
              console.error(`[PNL] Error fetching from ${plantName}:`, err)
            }
          })
          
          await Promise.all(fetchPromises)
          console.log(`[PNL] Total aggregated rows from all plants: ${allRows.length}`)
          
          if (allRows.length > 0) {
            const { curr, prev } = computePNLFromGL(allRows)
            console.log('[PNL] Computed consolidated PNL values:', { curr, prev })
            setCurrValues(curr)
            setPrevValues(prev)
          } else {
            console.log('[PNL] No data found across all plants')
            setCurrValues({})
            setPrevValues({})
          }
        } else {
          // Normal single plant fetch
          // Pass the original selected period dates - backend will calculate FY from these
          const glParams = new URLSearchParams({
            location: loc,
            period_from: pFrom,
            period_to: pTo,
            financial_reporting: fin,
          })
          
          console.log('Fetching GL data with params:', glParams.toString())
          
          const glResponse = await fetch(`/api/get-gl-ledger-data?${glParams}`)
          console.log('GL Response status:', glResponse.status)
          
          const glJson = await glResponse.json()
          console.log('GL Response data:', glJson)
          
          if (Array.isArray(glJson) && glJson.length > 0) {
            const rows = glJson.map((item: Record<string, string>) => [
              item.gl_code, item.gl_description,
              item.head1, item.head2, item.head3, item.head4, item.head5,
              item.amount, item.amount1,
            ])
            console.log('Processed GL rows:', rows)
            
            const { curr, prev } = computePNLFromGL(rows)
            console.log('Computed PNL values:', { curr, prev })
            
            setCurrValues(curr)
            setPrevValues(prev)
          } else {
            console.log('No GL data found')
            setCurrValues({})
            setPrevValues({})
          }
        }
      } catch (e) {
        console.error('PNL compute error:', e)
        setCurrValues({})
        setPrevValues({})
      } finally {
        setLoading(false)
      }
    }
    fetchAndCompute()
  }, [form.plant, form.periodFrom, form.periodTo, form.consolidate, plants])

  // ── Form update ──────────────────────────────────────────
  const updateForm = useCallback(<K extends keyof PNLFormData>(field: K, value: PNLFormData[K]) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }, [])

  // ── Manual cell edits ────────────────────────────────────
  const updateCurr = useCallback((key: string, value: string) => {
    setCurrValues(prev => ({ ...prev, [key]: value }))
  }, [])

  const updatePrev = useCallback((key: string, value: string) => {
    setPrevValues(prev => ({ ...prev, [key]: value }))
  }, [])

  return {
    form, updateForm,
    currValues, prevValues,
    updateCurr, updatePrev,
    loading,
  }
}