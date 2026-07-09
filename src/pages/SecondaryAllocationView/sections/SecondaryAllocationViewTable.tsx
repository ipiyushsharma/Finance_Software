import React, { useRef, useLayoutEffect } from 'react'
import { FixedTable } from './table/FixedTable'
import { ScrollTable } from './table/ScrollTable'

interface ParentRow {
  code: string
  name: string
  base: string
  amount: number
  head: string
  costGroup: string
}

interface ChildCC {
  code: string
  name: string
  dept: string
  head: string
  columnTotal: number
}

interface SecondaryAllocationViewTableProps {
  parentRows: ParentRow[]
  allChildCCs: ChildCC[]
  costCenterByHead: Record<string, ChildCC[]>
  sortedHeads: string[]
  finalDistributions: Record<string, Record<string, number>>
  runningSnapsPerRow: Record<string, number>[]
  finalRunningTotals: Record<string, number>
  formatCurrency: (amount: number, full?: boolean) => string
  selectedRowIndex: number | null
  onSelectRow: (rowIndex: number | null) => void
  onCostGroupChange: (rowIndex: number, value: string) => void
}

export const SecondaryAllocationViewTable: React.FC<SecondaryAllocationViewTableProps> = ({
  parentRows,
  allChildCCs,
  costCenterByHead,
  sortedHeads,
  finalDistributions,
  runningSnapsPerRow,
  finalRunningTotals,
  formatCurrency,
  selectedRowIndex,
  onSelectRow,
  onCostGroupChange,
}) => {
  const fixedTableRef = useRef<HTMLDivElement>(null)
  const scrollableTableRef = useRef<HTMLDivElement>(null)

  const [costGroupFilter, setCostGroupFilter] = React.useState<string>('')
  
  const uniqueCostGroups = React.useMemo(() => {
    return Array.from(new Set(parentRows.map(p => p.costGroup).filter(Boolean))).sort()
  }, [parentRows])

  // Filter out Production rows and apply Cost Group filter
  const nonProdIndices = parentRows
    .map((p, i) => {
      if (p.head === 'Production') return -1
      if (costGroupFilter && p.costGroup !== costGroupFilter) return -1
      return i
    })
    .filter(i => i !== -1)

  const nonProdRows = parentRows.filter((p, i) => {
    if (p.head === 'Production') return false
    if (costGroupFilter && p.costGroup !== costGroupFilter) return false
    return true
  })
  const nonProdSnaps = nonProdIndices.map(i => runningSnapsPerRow[i]).filter(Boolean)

  // Map filtered index -> original index for row selection
  const filteredToOriginal = nonProdRows.map(fp =>
    parentRows.findIndex(p => p.code === fp.code && p.head === fp.head)
  )

  const selectedFilteredIdx =
    selectedRowIndex !== null
      ? filteredToOriginal.indexOf(selectedRowIndex)
      : null

  const handleSelectRow = (filteredIdx: number | null) => {
    if (filteredIdx === null) {
      onSelectRow(null)
    } else {
      onSelectRow(filteredToOriginal[filteredIdx] ?? null)
    }
  }

  const handleCostGroupChange = (filteredIdx: number, value: string) => {
    const origIdx = filteredToOriginal[filteredIdx]
    if (origIdx !== undefined) onCostGroupChange(origIdx, value)
  }

  const fixedTheadRef = useRef<HTMLTableSectionElement>(null)
  const scrollableTheadRef = useRef<HTMLTableSectionElement>(null)
  const fixedTbodyRef = useRef<HTMLTableSectionElement>(null)
  const scrollableTbodyRef = useRef<HTMLTableSectionElement>(null)

  // Calculate sync row heights after layout rendering
  useLayoutEffect(() => {
    // Sync head rows
    if (fixedTheadRef.current && scrollableTheadRef.current) {
      const fixedRows = fixedTheadRef.current.querySelectorAll('tr')
      const scrollableRows = scrollableTheadRef.current.querySelectorAll('tr')

      fixedRows.forEach((fr, i) => {
        if (scrollableRows[i]) {
          const sr = scrollableRows[i]
          // Reset
          fr.style.height = 'auto'
          sr.style.height = 'auto'

          const fHeight = fr.getBoundingClientRect().height
          const sHeight = sr.getBoundingClientRect().height
          const maxH = Math.max(fHeight, sHeight)

          fr.style.height = `${maxH}px`
          sr.style.height = `${maxH}px`
        }
      })
    }

    // Sync body rows
    if (fixedTbodyRef.current && scrollableTbodyRef.current) {
      const fixedRows = fixedTbodyRef.current.querySelectorAll('tr')
      const scrollableRows = scrollableTbodyRef.current.querySelectorAll('tr')

      fixedRows.forEach((fr, i) => {
        if (scrollableRows[i]) {
          const sr = scrollableRows[i]

          fr.style.height = 'auto'
          sr.style.height = 'auto'

          const fHeight = fr.getBoundingClientRect().height
          const sHeight = sr.getBoundingClientRect().height
          const maxH = Math.max(fHeight, sHeight)

          fr.style.height = `${maxH}px`
          sr.style.height = `${maxH}px`
        }
      })
    }
  }, [nonProdRows.length, allChildCCs.length, costGroupFilter]) // re-run only if data shape changes

  // Scroll Sync handlers
  const handleFixedScroll = () => {
    if (!fixedTableRef.current || !scrollableTableRef.current) return
    scrollableTableRef.current.scrollTop = fixedTableRef.current.scrollTop
  }

  const handleScrollableScroll = () => {
    if (!fixedTableRef.current || !scrollableTableRef.current) return
    fixedTableRef.current.scrollTop = scrollableTableRef.current.scrollTop
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mt-4">
      <div className="flex gap-0 overflow-hidden rounded-lg border border-gray-200">
        <FixedTable
          parentRows={nonProdRows}
          allChildCCs={allChildCCs}
          formatCurrency={formatCurrency}
          fixedTableRef={fixedTableRef}
          fixedTheadRef={fixedTheadRef}
          fixedTbodyRef={fixedTbodyRef}
          onFixedScroll={handleFixedScroll}
          selectedRowIndex={selectedFilteredIdx}
          onSelectRow={handleSelectRow}
          onCostGroupChange={handleCostGroupChange}
          finalDistributions={finalDistributions}
          costGroupFilter={costGroupFilter}
          onCostGroupFilterChange={setCostGroupFilter}
          uniqueCostGroups={uniqueCostGroups}
        />

        <ScrollTable
          parentRows={nonProdRows}
          allChildCCs={allChildCCs}
          costCenterByHead={costCenterByHead}
          sortedHeads={sortedHeads}
          finalDistributions={finalDistributions}
          runningSnapsPerRow={nonProdSnaps}
          finalRunningTotals={finalRunningTotals}
          formatCurrency={formatCurrency}
          scrollableTableRef={scrollableTableRef}
          scrollableTheadRef={scrollableTheadRef}
          scrollableTbodyRef={scrollableTbodyRef}
          onScrollableScroll={handleScrollableScroll}
        />
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }

        .custom-x-scrollbar::-webkit-scrollbar {
          height: 10px;
        }
      `}} />
    </div>
  )
}