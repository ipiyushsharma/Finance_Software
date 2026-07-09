// Path: src/pages/CostCenters/CostCenterList.tsx
// ============================================================

import React, { useState, useEffect, useCallback } from 'react'

interface CostCenter {
  code: string
  name: string
  head: string
  additional_info: string
  flag: 'Green Flag' | 'Red Flag'
}

const CostCenterList: React.FC = () => {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ── Load from API ─────────────────────────────────────────
  useEffect(() => {
    const cin = (() => { try { return localStorage.getItem('cin') || '' } catch { return '' } })()
    if (!cin) { setError('CIN not found. Please login again.'); setLoading(false); return }

    const fetchData = async () => {
      try {
        const res = await fetch(`/users/company-info/${cin}/`)
        const data = await res.json()
        setCostCenters(data.cost_centers || [])
      } catch {
        setError('Error loading cost centers.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // ── Export CSV ────────────────────────────────────────────
  const exportToCSV = useCallback(() => {
    const rows = [
      ['Cost Center Code', 'Cost Center Name', 'Cost Center Head', 'Department', 'Flag'],
      ...costCenters.map(cc => [
        `"${cc.code}"`, `"${cc.name}"`, `"${cc.head}"`,
        `"${cc.additional_info}"`, `"${cc.flag}"`,
      ]),
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    a.download = 'cost_centers.csv'
    a.click()
  }, [costCenters])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
          List of Cost Centers
        </h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-blue-600 border-b-2 border-blue-500 pb-1 pr-4">
              Cost Centers
            </h2>
            <button onClick={exportToCSV}
              className="px-4 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
              Export to CSV
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="text-center py-10 text-gray-400">Loading...</div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-4 text-red-500">{error}</div>
          )}

          {/* Table */}
          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm" id="costTable">
                <thead>
                  <tr className="bg-gray-50">
                    {['Cost Center Code', 'Cost Center Name', 'Cost Center Head', 'Department', 'Flag'].map(h => (
                      <th key={h} className="border border-gray-200 px-3 py-2 text-left text-blue-600 font-semibold text-xs">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {costCenters.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="border border-gray-200 px-4 py-8 text-center text-gray-400">
                        No cost centers found.
                      </td>
                    </tr>
                  ) : (
                    costCenters.map((cc, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="border border-gray-200 px-3 py-2">{cc.code}</td>
                        <td className="border border-gray-200 px-3 py-2">{cc.name}</td>
                        <td className="border border-gray-200 px-3 py-2">{cc.head}</td>
                        <td className="border border-gray-200 px-3 py-2">{cc.additional_info}</td>
                        <td className="border border-gray-200 px-3 py-2 text-center">
                          <span className={`inline-block w-8 h-5 rounded ${cc.flag === 'Green Flag' ? 'bg-green-500' : 'bg-red-500'}`} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default CostCenterList