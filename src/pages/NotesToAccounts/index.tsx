// Path: src/pages/NotesToAccounts/index.tsx
// ============================================================
// Professional Hierarchical P&L Tree Table Interface

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

// ============================================================================
// Type Definitions
// ============================================================================

interface GLDetail {
  glCode: string
  glDescription: string
  amount: string
  amount1: string
}

interface TreeNode {
  id: string
  name: string
  level: number
  type: 'income' | 'expense' | 'tax'
  amount: number
  amount1: number
  children?: TreeNode[]
  glDetails?: GLDetail[]
  isExpanded?: boolean
}

// ============================================================================
// P&L Head Classification Keywords
// ============================================================================

const INCOME_KEYWORDS = [
  'income', 'revenue', 'profit', 'sales', 'turnover', 'other income',
  'total income', 'i. income', 'revenue from operations'
]

const EXPENSE_KEYWORDS = [
  'expense', 'expenses', 'cost', 'operating', 'total expense', 'total cost',
  'ii. expenses', 'iii. expenses', 'iv. expenses', 'v. expenses',
  'employee benefits', 'finance costs', 'depreciation', 'material',
  'purchases', 'inventory', 'changes in inventories'
]

const TAX_KEYWORDS = [
  'tax', 'current tax', 'deferred tax', 'mat credit', 'income tax',
  'iv. tax expense'
]

// Classify a head name into a type
const classifyHead = (headName: string): 'income' | 'expense' | 'tax' => {
  const normalized = headName.toLowerCase().trim()

  if (TAX_KEYWORDS.some(kw => normalized.includes(kw))) return 'tax'
  if (INCOME_KEYWORDS.some(kw => normalized.includes(kw))) return 'income'
  if (EXPENSE_KEYWORDS.some(kw => normalized.includes(kw))) return 'expense'

  // Default to 'expense' for unrecognized heads (most common case)
  return 'expense'
}

// Get color class based on type
const getTypeColorClass = (type: 'income' | 'expense' | 'tax', isHeader: boolean = false): string => {
  switch (type) {
    case 'income':
      return isHeader ? 'bg-green-50 text-green-800' : 'text-green-700'
    case 'expense':
      return isHeader ? 'bg-red-50 text-red-800' : 'text-red-700'
    case 'tax':
      return isHeader ? 'bg-gray-100 text-gray-800' : 'text-gray-700'
  }
}

// Get border color based on type
const getTypeBorderColor = (type: 'income' | 'expense' | 'tax'): string => {
  switch (type) {
    case 'income': return 'border-l-green-400'
    case 'expense': return 'border-l-red-400'
    case 'tax': return 'border-l-gray-400'
  }
}

// ============================================================================
// Format Helpers
// ============================================================================

const formatAmount = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) || 0 : amount
  return num.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })
}

// ============================================================================
// Icons
// ============================================================================

const ExpandIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <svg
    className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)

const FolderIcon: React.FC<{ type: 'income' | 'expense' | 'tax'; open: boolean }> = ({ type, open }) => {
  const colors = {
    income: '#16a34a',
    expense: '#dc2626',
    tax: '#6b7280',
  }

  return (
    <svg className="w-4 h-4 mr-1 flex-shrink-0" fill={colors[type]} viewBox="0 0 20 20">
      {open ? (
        <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
      ) : (
        <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
      )}
    </svg>
  )
}

// ============================================================================
// GL Details Inline Table Component
// ============================================================================

interface GLDetailsTableProps {
  glDetails: GLDetail[]
  parentName: string
}

const GLDetailsTable: React.FC<GLDetailsTableProps> = ({ glDetails, parentName }) => {
  const totalCurrent = glDetails.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)
  const totalPrevious = glDetails.reduce((sum, d) => sum + (parseFloat(d.amount1) || 0), 0)

  return (
    <div className="mt-2 mb-2 ml-8 mr-4 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 bg-gray-100 border-b border-gray-200">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          GL Details for: {parentName}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-200">
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                GL Code
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Description
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Current Year (₹)
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Previous Year (₹)
              </th>
            </tr>
          </thead>
          <tbody>
            {glDetails.map((detail, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 hover:bg-white/50 transition-colors"
              >
                <td className="px-4 py-2 font-mono text-xs text-gray-600">
                  {detail.glCode}
                </td>
                <td className="px-4 py-2 text-gray-700">
                  {detail.glDescription}
                </td>
                <td className="px-4 py-2 text-right font-mono text-gray-700">
                  {formatAmount(detail.amount)}
                </td>
                <td className="px-4 py-2 text-right font-mono text-gray-700">
                  {formatAmount(detail.amount1)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-100 border-t border-gray-200 font-semibold">
              <td colSpan={2} className="px-4 py-2 text-right text-gray-700">
                Total:
              </td>
              <td className="px-4 py-2 text-right font-mono text-gray-800">
                {formatAmount(totalCurrent)}
              </td>
              <td className="px-4 py-2 text-right font-mono text-gray-800">
                {formatAmount(totalPrevious)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

// ============================================================================
// Tree Row Component
// ============================================================================

interface TreeRowProps {
  node: TreeNode
  level: number
  isExpanded: boolean
  onToggle: (nodeId: string) => void
  showGLDetails: boolean
  onToggleGLDetails: (nodeId: string) => void
}

const TreeRow: React.FC<TreeRowProps> = ({
  node,
  level,
  isExpanded,
  onToggle,
  showGLDetails,
  onToggleGLDetails,
}) => {
  const hasChildren = node.children && node.children.length > 0
  const hasGLDetails = node.glDetails && node.glDetails.length > 0
  const isLeafNode = !hasChildren && hasGLDetails

  // Level-based styling
  const getLevelStyles = () => {
    switch (level) {
      case 0: // Primary Head
        return 'font-bold text-base'
      case 1: // Sub Head
        return 'font-semibold text-sm'
      case 2: // Account Head
        return 'font-normal text-sm'
      default:
        return 'font-normal text-sm'
    }
  }

  const indentation = level * 24 // 24px per level

  return (
    <>
      {/* Main Row */}
      <tr
        className={`
          group cursor-pointer transition-colors duration-150
          border-b border-gray-100
          ${getTypeColorClass(node.type, level < 2)}
          ${getTypeBorderColor(node.type)}
          border-l-4
          hover:bg-blue-50/50
          ${level === 0 ? 'bg-gray-50/80' : ''}
        `}
        onClick={() => {
          if (hasChildren) {
            onToggle(node.id)
          } else if (isLeafNode) {
            onToggleGLDetails(node.id)
          }
        }}
      >
        <td className="px-0 py-2">
          <div
            className="flex items-center"
            style={{ paddingLeft: `${indentation + 16}px` }}
          >
            {/* Expand/Collapse Icon */}
            <span className="w-5 h-5 flex items-center justify-center mr-1">
              {hasChildren ? (
                <ExpandIcon expanded={isExpanded} />
              ) : isLeafNode ? (
                <ExpandIcon expanded={showGLDetails} />
              ) : (
                <span className="w-4" />
              )}
            </span>

            {/* Folder Icon */}
            {(hasChildren || isLeafNode) && (
              <FolderIcon type={node.type} open={hasChildren ? isExpanded : showGLDetails} />
            )}

            {/* Node Name */}
            <span className={`${getLevelStyles()} text-gray-800`}>
              {node.name}
            </span>
          </div>
        </td>
        <td className="px-4 py-2 text-right">
          <span className={`font-mono ${level === 0 ? 'font-bold' : ''}`}>
            {formatAmount(node.amount)}
          </span>
        </td>
        <td className="px-4 py-2 text-right">
          <span className={`font-mono ${level === 0 ? 'font-bold' : ''} text-gray-500`}>
            {formatAmount(node.amount1)}
          </span>
        </td>
      </tr>

      {/* GL Details Inline (for leaf nodes) */}
      {isLeafNode && showGLDetails && node.glDetails && (
        <tr>
          <td colSpan={3} className="px-0 py-0">
            <GLDetailsTable glDetails={node.glDetails} parentName={node.name} />
          </td>
        </tr>
      )}
    </>
  )
}

// ============================================================================
// Main Component
// ============================================================================

const NotesToAccounts: React.FC = () => {
  const [searchParams] = useSearchParams()

  const location = searchParams.get('location') || ''
  const periodFrom = searchParams.get('periodFrom') || ''
  const periodTo = searchParams.get('periodTo') || ''
  const financial = searchParams.get('financial') || ''

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Tree state
  const [treeData, setTreeData] = useState<TreeNode[]>([])
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
  const [glDetailsExpanded, setGlDetailsExpanded] = useState<Set<string>>(new Set())

  // Enhanced fetch that captures head information
  const fetchAndBuildTree = useCallback(async () => {
    if (!location || !periodFrom || !periodTo || !financial) {
      setError('Missing required parameters')
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        location,
        period_from: periodFrom,
        period_to: periodTo,
        financial_reporting: financial,
      })

      const response = await fetch(`/api/get-gl-ledger-data?${params}`)
      const data = await response.json()

      if (!Array.isArray(data)) {
        setError('No data found.')
        setLoading(false)
        return
      }

      // Build hierarchical tree structure
      // Structure: head1 -> head2 -> head3 -> head4 -> head5 -> GL details
      const level1Map = new Map<string, TreeNode>()
      const level2Map = new Map<string, TreeNode>()
      const level3Map = new Map<string, TreeNode>()
      const level4Map = new Map<string, TreeNode>()

      // First pass: collect all GL details grouped by the full hierarchy
      const hierarchyGroups = new Map<string, {
        head1: string
        head2: string
        head3: string
        head4: string
        head5: string
        glDetails: GLDetail[]
      }>()

      data.forEach((item: Record<string, unknown>) => {
        const head1 = ((item.head1 as string) || 'Others').trim() || 'Others'
        const head2 = ((item.head2 as string) || 'Others').trim() || 'Others'
        const head3 = ((item.head3 as string) || 'Others').trim() || 'Others'
        const head4 = ((item.head4 as string) || 'Others').trim() || 'Others'
        const head5 = ((item.head5 as string) || 'Others').trim() || 'Others'

        const key = `${head1}||${head2}||${head3}||${head4}||${head5}`

        if (!hierarchyGroups.has(key)) {
          hierarchyGroups.set(key, {
            head1,
            head2,
            head3,
            head4,
            head5,
            glDetails: [],
          })
        }

        hierarchyGroups.get(key)!.glDetails.push({
          glCode: (item.gl_code as string) || '',
          glDescription: (item.gl_description as string) || '',
          amount: (item.amount as string)?.toString() || '0',
          amount1: (item.amount1 as string)?.toString() || '0',
        })
      })

      // Second pass: build tree nodes
      let nodeId = 0
      const generateId = () => `node-${nodeId++}`

      hierarchyGroups.forEach((group) => {
        const { head1, head2, head3, head4, head5, glDetails } = group

        // Calculate totals for this group
        const totalCurrent = glDetails.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)
        const totalPrevious = glDetails.reduce((sum, d) => sum + (parseFloat(d.amount1) || 0), 0)

        // Level 5 (head5) - Leaf node with GL details
        const level5Node: TreeNode = {
          id: generateId(),
          name: head5,
          level: 4,
          type: classifyHead(head1),
          amount: totalCurrent,
          amount1: totalPrevious,
          glDetails,
        }

        // Level 4 (head4)
        const level4Key = `${head1}||${head2}||${head3}||${head4}`
        if (!level4Map.has(level4Key)) {
          level4Map.set(level4Key, {
            id: generateId(),
            name: head4,
            level: 3,
            type: classifyHead(head1),
            amount: 0,
            amount1: 0,
            children: [],
          })
        }
        level4Map.get(level4Key)!.children!.push(level5Node)
        level4Map.get(level4Key)!.amount += totalCurrent
        level4Map.get(level4Key)!.amount1 += totalPrevious

        // Level 3 (head3)
        const level3Key = `${head1}||${head2}||${head3}`
        if (!level3Map.has(level3Key)) {
          level3Map.set(level3Key, {
            id: generateId(),
            name: head3,
            level: 2,
            type: classifyHead(head1),
            amount: 0,
            amount1: 0,
            children: [],
          })
        }
        level3Map.get(level3Key)!.children!.push(level4Map.get(level4Key)!)
        level3Map.get(level3Key)!.amount += level4Map.get(level4Key)!.amount
        level3Map.get(level3Key)!.amount1 += level4Map.get(level4Key)!.amount1

        // Level 2 (head2)
        const level2Key = `${head1}||${head2}`
        if (!level2Map.has(level2Key)) {
          level2Map.set(level2Key, {
            id: generateId(),
            name: head2,
            level: 1,
            type: classifyHead(head1),
            amount: 0,
            amount1: 0,
            children: [],
          })
        }

        // Only add level3 if not already added
        const level3Node = level3Map.get(level3Key)!
        if (!level2Map.get(level2Key)!.children!.find(c => c.id === level3Node.id)) {
          level2Map.get(level2Key)!.children!.push(level3Node)
        }
        level2Map.get(level2Key)!.amount += level3Node.amount
        level2Map.get(level2Key)!.amount1 += level3Node.amount1

        // Level 1 (head1)
        if (!level1Map.has(head1)) {
          level1Map.set(head1, {
            id: generateId(),
            name: head1,
            level: 0,
            type: classifyHead(head1),
            amount: 0,
            amount1: 0,
            children: [],
          })
        }

        // Only add level2 if not already added
        const level2Node = level2Map.get(level2Key)!
        if (!level1Map.get(head1)!.children!.find(c => c.id === level2Node.id)) {
          level1Map.get(head1)!.children!.push(level2Node)
        }
        level1Map.get(head1)!.amount += level2Node.amount
        level1Map.get(head1)!.amount1 += level2Node.amount1
      })

      // Convert maps to arrays and filter only P&L heads (exclude Balance Sheet heads)
      const allLevel1Nodes = Array.from(level1Map.values())
      const pnlHeads = allLevel1Nodes.filter(node => {
        const name = node.name.toLowerCase().trim()
        // Only include P&L related heads
        return name.includes('income') || 
               name.includes('expense') || 
               name.includes('revenue') || 
               name.includes('tax') ||
               name.includes('profit') ||
               name.includes('loss') ||
               name.match(/^[ivx]+\./i) // Roman numerals like I., II., III., IV., V.
      })

      setTreeData(pnlHeads)
      setError('')
    } catch (err) {
      console.error('Error building tree:', err)
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [location, periodFrom, periodTo, financial])

  useEffect(() => {
    fetchAndBuildTree()
  }, [fetchAndBuildTree])

  // Toggle node expansion
  // - At Level 0 (Primary Head): accordion style - only one head open at a time
  // - At deeper levels: independent expansion (don't close parent)
  const toggleNode = useCallback((nodeId: string, level: number = 0) => {
    setExpandedNodes(prev => {
      if (prev.has(nodeId)) {
        // If clicking to close, just close this one and its children
        const newSet = new Set(prev)
        newSet.delete(nodeId)
        return newSet
      } else {
        if (level === 0) {
          // At root level (Level 0): close all other root nodes (accordion style)
          // Keep only this node expanded at root level
          return new Set([nodeId])
        } else {
          // At deeper levels: just add this node, don't close siblings or parent
          const newSet = new Set(prev)
          newSet.add(nodeId)
          return newSet
        }
      }
    })
  }, [])

  // Toggle GL details expansion
  const toggleGLDetails = useCallback((nodeId: string) => {
    setGlDetailsExpanded(prev => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }, [])

  // Recursively render tree rows
  const renderTreeRows = useCallback((nodes: TreeNode[], level: number = 0): React.ReactNode[] => {
    const rows: React.ReactNode[] = []

    nodes.forEach(node => {
      const isExpanded = expandedNodes.has(node.id)
      const showGLDetails = glDetailsExpanded.has(node.id)

      // Create a bound toggle function that includes the level
      const handleToggle = () => toggleNode(node.id, level)

      rows.push(
        <TreeRow
          key={node.id}
          node={node}
          level={level}
          isExpanded={isExpanded}
          onToggle={handleToggle}
          showGLDetails={showGLDetails}
          onToggleGLDetails={toggleGLDetails}
        />
      )

      // Render children if expanded
      if (isExpanded && node.children && node.children.length > 0) {
        const childRows = renderTreeRows(node.children, level + 1)
        rows.push(...childRows)
      }
    })

    return rows
  }, [expandedNodes, glDetailsExpanded, toggleNode, toggleGLDetails])

  // Calculate grand totals
  const grandTotals = useMemo(() => {
    let income = 0
    let expense = 0
    let tax = 0

    treeData.forEach(node => {
      switch (node.type) {
        case 'income':
          income += node.amount
          break
        case 'expense':
          expense += node.amount
          break
        case 'tax':
          tax += node.amount
          break
      }
    })

    return {
      income,
      expense,
      tax,
      profitBeforeTax: income - expense,
      profitAfterTax: income - expense - tax,
    }
  }, [treeData])

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Summary Cards */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Profit & Loss - Notes to Accounts
          </h1>
          
          {/* Summary Cards - moved to top */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-4 border border-green-200 shadow-sm">
              <div className="text-xs text-green-600 font-semibold uppercase tracking-wide">
                Total Income
              </div>
              <div className="text-lg font-bold text-green-800 mt-1">
                ₹ {formatAmount(grandTotals.income)}
              </div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 border border-red-200 shadow-sm">
              <div className="text-xs text-red-600 font-semibold uppercase tracking-wide">
                Total Expense
              </div>
              <div className="text-lg font-bold text-red-800 mt-1">
                ₹ {formatAmount(grandTotals.expense)}
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 shadow-sm">
              <div className="text-xs text-blue-600 font-semibold uppercase tracking-wide">
                Profit After Tax
              </div>
              <div className="text-lg font-bold text-blue-800 mt-1">
                ₹ {formatAmount(grandTotals.profitAfterTax)}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <div className="text-gray-500">Loading P&L data...</div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-8 text-center">
              <div className="text-red-500 mb-2">{error}</div>
              <div className="text-sm text-gray-500">
                Please check your filters and try again.
              </div>
            </div>
          )}

          {!loading && !error && treeData.length === 0 && (
            <div className="p-8 text-center">
              <div className="text-gray-500">
                No P&L data found for the selected filters.
              </div>
            </div>
          )}

          {!loading && !error && treeData.length > 0 && (
            <>
              {/* Legend */}
              <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-6 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-green-500 rounded-sm"></span>
                  Income
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-500 rounded-sm"></span>
                  Expense
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-gray-400 rounded-sm"></span>
                  Tax
                </span>
                <span className="text-gray-400 ml-auto">
                  Click rows to expand/collapse
                </span>
              </div>

              {/* Tree Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100 border-b-2 border-gray-300 sticky top-0 z-10">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide w-2/3">
                        Particulars
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Current Year (₹)
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Previous Year (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {renderTreeRows(treeData)}
                  </tbody>
                  <tfoot>
                    {/* Grand Totals */}
                    <tr className="bg-gray-100 border-t-2 border-gray-300 font-bold">
                      <td className="px-4 py-3 text-left">
                        <span className="text-gray-800">Grand Total</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-gray-800">
                        {formatAmount(grandTotals.income - grandTotals.expense - grandTotals.tax)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-gray-500">
                        {formatAmount(
                          treeData.reduce((sum, n) => sum + n.amount1, 0) / 2
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

            </>
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-4 text-center text-xs text-gray-400">
          <p>Data sourced from GL Ledger (users_glledgermapping)</p>
          <p className="mt-1">
            This is a read-only view. For edits, please contact your administrator.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NotesToAccounts