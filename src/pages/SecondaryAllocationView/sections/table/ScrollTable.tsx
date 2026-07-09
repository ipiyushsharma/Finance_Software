import React from 'react'
import { getHeadColor } from '../../../../hooks/usePrimaryAllocationView'

interface ParentRow {
  code: string
  name: string
  base: string
  amount: number
  head: string
}

interface ChildCC {
  code: string
  name: string
  dept: string
  head: string
  columnTotal: number
}

interface ScrollTableProps {
  parentRows: ParentRow[]
  allChildCCs: ChildCC[]
  costCenterByHead: Record<string, ChildCC[]>
  sortedHeads: string[]
  finalDistributions: Record<string, Record<string, number>>
  runningSnapsPerRow: Record<string, number>[]
  finalRunningTotals: Record<string, number>
  formatCurrency: (amount: number, full?: boolean) => string
  scrollableTableRef: React.RefObject<HTMLDivElement | null>
  scrollableTheadRef: React.RefObject<HTMLTableSectionElement | null>
  scrollableTbodyRef: React.RefObject<HTMLTableSectionElement | null>
  onScrollableScroll: () => void
}

const areEqual = (prevProps: ScrollTableProps, nextProps: ScrollTableProps) => {
  if (prevProps.parentRows.length !== nextProps.parentRows.length) return false;
  if (prevProps.finalDistributions !== nextProps.finalDistributions) return false;
  if (prevProps.runningSnapsPerRow !== nextProps.runningSnapsPerRow) return false;
  if (prevProps.allChildCCs !== nextProps.allChildCCs) return false;
  if (prevProps.costCenterByHead !== nextProps.costCenterByHead) return false;
  if (prevProps.sortedHeads !== nextProps.sortedHeads) return false;
  if (prevProps.finalRunningTotals !== nextProps.finalRunningTotals) return false;
  return true;
}

export const ScrollTable = React.memo((props: ScrollTableProps) => {
  const {
    parentRows,
    allChildCCs,
    costCenterByHead,
    sortedHeads,
    finalDistributions,
    runningSnapsPerRow,
    finalRunningTotals,
    formatCurrency,
    scrollableTableRef,
    scrollableTheadRef,
    scrollableTbodyRef,
    onScrollableScroll,
  } = props;

  return (
    <div
      ref={scrollableTableRef}
      onScroll={onScrollableScroll}
      className="overflow-auto flex-1 bg-white custom-scrollbar custom-x-scrollbar"
      style={{ maxHeight: '539px' }}
    >
      <table className="border-collapse text-xs" style={{ tableLayout: 'fixed', minWidth: 'max-content' }}>
        <thead ref={scrollableTheadRef} className="sticky top-0 bg-white z-20">
          <tr className="bg-green-600 text-white">
            {sortedHeads.map((head, idx) => {
              const details = costCenterByHead[head]
              return (
                  <th 
                    key={idx} 
                    colSpan={details.length} 
                    className="border border-gray-300 px-2 py-1.5 font-semibold text-center text-xs"
                    style={{ minWidth: details.length * 110, backgroundColor: getHeadColor(head) || '#16a34a' }}
                  >
                  {head}
                </th>
              )
            })}
            <th className="border border-gray-300 px-2 py-1.5 font-semibold text-center text-xs" style={{ width: 120 }}>
              Total
            </th>
          </tr>
          <tr className="bg-green-400 text-white">
            {sortedHeads.map(head => costCenterByHead[head].map(cc => (
              <th key={cc.code} style={{ backgroundColor: getHeadColor(head) || '#4ade80', width: 110 }} className="border border-white/20 px-2 py-1 text-center text-xs font-semibold">{cc.code}</th>
            )))}
            <th className="border border-green-300 px-2 py-1" />
          </tr>
          <tr className="bg-green-400 text-white">
            {sortedHeads.map(head => costCenterByHead[head].map(cc => (
              <th key={cc.code} style={{ backgroundColor: getHeadColor(head) || '#4ade80', width: 110, maxWidth: 110 }} className="border border-white/20 px-1 py-1.5 text-center text-xs font-normal truncate">
                <span title={cc.name} className="block truncate">{cc.name}</span>
              </th>
            )))}
            <th className="border border-green-300 px-2 py-1" />
          </tr>
          <tr className="bg-green-400 text-white">
            {sortedHeads.map(head => costCenterByHead[head].map(cc => (
              <th key={cc.code} style={{ backgroundColor: getHeadColor(head) || '#4ade80', width: 110 }} className="border border-white/20 px-1 py-1 text-center text-xs font-normal truncate">
                <span title={cc.dept} className="block truncate">{cc.dept}</span>
              </th>
            )))}
            <th className="border border-green-300 px-2 py-1" />
          </tr>
          <tr className="bg-green-800 text-white">
            {sortedHeads.map(head => costCenterByHead[head].map(cc => (
              <th key={cc.code} style={{ backgroundColor: getHeadColor(head) || '#166534', width: 110 }} className="border border-white/10 px-1 py-1.5 text-center text-xs font-bold">
                {cc.columnTotal !== 0 ? formatCurrency(cc.columnTotal) : ''}
              </th>
            )))}
            <th className="border border-green-700 px-2 py-1" />
          </tr>
        </thead>
        <tbody ref={scrollableTbodyRef}>
          {parentRows.map((parent, rIdx) => {
            const dist = finalDistributions[parent.code] || {}
            const snap = runningSnapsPerRow[rIdx] || {}

            // Distribution row total
            const rowTotal = allChildCCs.reduce((sum, cc) => sum + (dist[cc.code] || 0), 0)

            return (
              <React.Fragment key={parent.code}>
                {/* Distribution Row */}
                <tr className={`${rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`} style={{ height: 32 }}>
                  {allChildCCs.map(cc => {
                    const val = dist[cc.code] || 0
                    const isSelf = cc.code === parent.code
                    const isReceiving = val > 0.001
                    const isZeroColumn = parentRows.some(p => p.code === cc.code && (p.head === 'Cost Pool' || p.head === 'Support Center' || p.head === 'Utility'))
                    const baseColor = getHeadColor(cc.head) || '#ffffff'
                    const inlineStyle = (isSelf || isReceiving || isZeroColumn) ? {} : { backgroundColor: baseColor + '15' }

                    return (
                      <td
                        key={cc.code}
                        className={`px-2 py-1.5 text-center border border-gray-200 transition-colors hover:bg-opacity-30 ${isSelf ? 'bg-orange-100 text-orange-600 font-bold' : ''} ${isZeroColumn ? 'bg-red-50' : ''} ${isReceiving ? 'bg-green-100 text-green-700 font-bold' : ''}`}
                        style={{ ...inlineStyle, height: 32, width: 110 }}
                      >
                        {isReceiving ? `+${formatCurrency(val, true)}` : (Math.abs(val) > 0.001 ? formatCurrency(val, true) : '')}
                      </td>
                    )
                  })}
                  <td className="border border-gray-200 px-2 py-0 text-xs text-right font-medium bg-gray-50" style={{ height: 32 }}>
                    {formatCurrency(rowTotal)}
                  </td>
                </tr>
                {/* Running Total Row */}
                <tr className="bg-gray-50 border-b-2 border-gray-300" style={{ height: 32 }}>
                  {allChildCCs.map(cc => {
                    const val = snap[cc.code] || 0
                    const baseColor = getHeadColor(cc.head) || '#ffffff'
                    return (
                      <td key={cc.code} className="px-2 py-1.5 text-center border border-gray-200 transition-colors hover:bg-opacity-30" style={{ backgroundColor: baseColor + '15', height: 32, width: 110 }}>
                        {Math.abs(val) > 0.001 ? formatCurrency(val, true) : ''}
                      </td>
                    )
                  })}
                  <td className="border border-gray-200 px-2 py-0 text-xs text-right font-medium bg-gray-50" style={{ height: 32 }}>
                    {(() => {
                      const rowSum = allChildCCs.reduce((sum, cc) => sum + (snap[cc.code] || 0), 0)
                      return formatCurrency(rowSum)
                    })()}
                  </td>
                </tr>
              </React.Fragment>
            )
          })}
          </tbody>
          <tfoot className="sticky bottom-0 z-10 bg-yellow-50 font-bold">
          {/* Grand Total Row Scrollable */}
          <tr className="border-t-2 border-yellow-400">
             {allChildCCs.map(cc => {
                const val = finalRunningTotals[cc.code] || 0
                const baseColor = getHeadColor(cc.head) || '#fef9c3'
                return (
                  <td key={cc.code} className="border border-gray-300 px-2 py-2 text-xs text-center text-white font-medium" style={{ backgroundColor: baseColor, width: 110 }}>
                    {Math.abs(val) > 0.001 ? formatCurrency(val) : ''}
                  </td>
                )
             })}
             <td className="border border-gray-300 px-2 py-2 text-xs text-right text-blue-700">
                {formatCurrency(allChildCCs.reduce((sum, cc) => sum + (finalRunningTotals[cc.code] || 0), 0))}
             </td>
          </tr>
          </tfoot>
      </table>
    </div>
  )
})