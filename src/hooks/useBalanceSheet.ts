// Path: src/hooks/useBalanceSheet.ts
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react'
import type { BSFormData, BSData } from '../types/balanceSheet'
import { getFinancialYear, getHeaderDates, computeBSFromGL } from '../utils/balanceSheetHelpers'

const getLocalValue = (key: string, fallback = '') => {
  try { return localStorage.getItem(key) || fallback } catch { return fallback }
}

export const useBalanceSheet = () => {
  // ── Form State ───────────────────────────────────────────
  const [form, setForm] = useState<BSFormData>(() => {
    const fy = getFinancialYear()
    return {
      company_name: getLocalValue('company_name') || getLocalValue('selectedCompany') || '',
      consolidate: '',
      plant: '',
      plantAddress: '',
      financialYearFrom: fy.from,
      financialYearTo: fy.to,
      periodFrom: '',
      periodTo: '',
      flag: '',
    }
  })

  // ── BS Data ──────────────────────────────────────────────
  const [currentBS, setCurrentBS] = useState<BSData>({})
  const [previousBS, setPreviousBS] = useState<BSData>({})
  const [loading, setLoading] = useState(true)  // true by default — fetch shuru hone se pehle
  const [error, setError] = useState('')

  // ── Plants list for consolidate mode ─────────────────────
  const [plants, setPlants] = useState<{ name: string }[]>([])
  const plantsFetched = useRef(false)

  // ── Header dates ─────────────────────────────────────────
  const { prevDate, currDate } = getHeaderDates(form.periodTo)

  // ── Fetch plants list ────────────────────────────────────
  useEffect(() => {
    if (plantsFetched.current) return
    const cin = getLocalValue('cin')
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
    const cin = getLocalValue('cin')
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
    const cin = getLocalValue('cin')
    const location = form.plant
    if (!cin || !location || location === 'Consolidate') return

    const controller = new AbortController()

    fetch(`/api/get-plants-for-gl-ledger/${cin}/`, { signal: controller.signal })
      .then(r => r.json())
      .then((plantsData: { name: string; address: string }[]) => {
        const found = plantsData.find(p => p.name === location)
        if (found) {
          setForm(prev => ({ ...prev, plantAddress: found.address }))
        }
      })
      .catch(() => {})

    return () => controller.abort()
  }, [form.plant])

  // ── Fetch Balance Sheet data based on filters ─────────────────────────────
  useEffect(() => {
    const loc = form.plant
    const pFrom = form.periodFrom
    const pTo = form.periodTo
    const fin = form.consolidate

    if (!loc || !pFrom || !pTo || !fin) {
      setCurrentBS({})
      setPreviousBS({})
      setLoading(false)
      return
    }

    const controller = new AbortController()

    const fetchData = async () => {
      try {
        // Check if consolidate mode
        if (loc === 'Consolidate') {
          console.log('[BS] Consolidate mode - fetching from all plants:', plants.length)
          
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
              
              console.log(`[BS] Fetching data for plant: ${plantName}`)
              
              const glResponse = await fetch(`/api/get-gl-ledger-data?${glParams}`, { signal: controller.signal })
              const glJson = await glResponse.json()
              
              if (Array.isArray(glJson) && glJson.length > 0) {
                const rows = glJson.map((item: Record<string, string>) => [
                  item.gl_code, item.gl_description,
                  item.head1, item.head2, item.head3, item.head4, item.head5,
                  item.amount, item.amount1,
                ])
                allRows.push(...rows)
                console.log(`[BS] Fetched ${rows.length} rows from ${plantName}`)
              }
            } catch (err) {
              console.error(`[BS] Error fetching from ${plantName}:`, err)
            }
          })
          
          await Promise.all(fetchPromises)
          console.log(`[BS] Total aggregated rows from all plants: ${allRows.length}`)
          
          if (allRows.length > 0) {
            const { curr, prev } = computeBSFromGL(allRows)
            console.log('[BS] Computed consolidated Balance Sheet values:', { curr, prev })
            setCurrentBS(curr)
            setPreviousBS(prev)
          } else {
            console.log('[BS] No data found across all plants')
            setCurrentBS({})
            setPreviousBS({})
          }
        } else {
          // Always compute Balance Sheet from live GL ledger data for the selected period.
          const glParams = new URLSearchParams({
            location: loc,
            period_from: pFrom,
            period_to: pTo,
            financial_reporting: fin,
          })
          
          console.log('[BS] Fetching GL data for Balance Sheet with params:', glParams.toString())
          const glResponse = await fetch(`/api/get-gl-ledger-data?${glParams}`, { signal: controller.signal })
          const glJson = await glResponse.json()
          console.log('[BS] GL Ledger response:', glJson)
          
          if (Array.isArray(glJson) && glJson.length > 0) {
            const rows = glJson.map((item: Record<string, unknown>) => [
              String(item.gl_code || ''),
              String(item.gl_description || ''),
              String(item.head1 || ''),
              String(item.head2 || ''),
              String(item.head3 || ''),
              String(item.head4 || ''),
              String(item.head5 || ''),
              String(item.amount ?? '0'),
              String(item.amount1 ?? '0'),
            ])
            
            console.log('[BS] Processed GL rows for BS computation:', rows.length)
            console.log('[BS] Sample row:', rows[0])
            
            const uniqueHead1 = [...new Set(rows.map(r => r[2]))]
            const uniqueHead2 = [...new Set(rows.map(r => r[3]))]
            console.log('[BS] Unique head1 values:', uniqueHead1)
            console.log('[BS] Unique head2 values:', uniqueHead2)
            
            const { curr, prev } = computeBSFromGL(rows)
            console.log('[BS] Computed Balance Sheet:', { curr, prev })
            setCurrentBS(curr)
            setPreviousBS(prev)
          } else {
            console.log('[BS] No GL data found')
            setCurrentBS({})
            setPreviousBS({})
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError('Failed to load Balance Sheet data')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    return () => controller.abort()
  }, [form.plant, form.periodFrom, form.periodTo, form.consolidate, plants])

  // ── Form update ──────────────────────────────────────────
  const updateForm = useCallback(<K extends keyof BSFormData>(field: K, value: BSFormData[K]) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }, [])

  // ── Cell updates ─────────────────────────────────────────
  const updateCurrentCell = useCallback((key: string, value: string) => {
    setCurrentBS(prev => ({ ...prev, [key]: value }))
  }, [])

  const updatePreviousCell = useCallback((key: string, value: string) => {
    setPreviousBS(prev => ({ ...prev, [key]: value }))
  }, [])

  return {
    form, updateForm,
    currentBS, previousBS,
    updateCurrentCell, updatePreviousCell,
    loading, error,
    prevDate, currDate,
  }
}