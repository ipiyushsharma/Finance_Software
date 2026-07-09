// Path: src/components/layout/Sidebar.tsx
// ============================================================

import { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { ChevronRight, ChevronLeft, User, LogOut } from "lucide-react"

type MenuItem = {
  title: string
  path?: string
  roles?: string[]
  children?: MenuItem[]
}

const menuData: MenuItem[] = [
        
  {
    title: "Company Info",
    roles: ["admin", "manager"],
    children: [
      { title: "General Information", path: "/general-info", roles: ["admin", "manager"] }
    ]
  },
  {
    title: "Accounting",
    roles: ["admin"],
    children: [
      { title: "GL Ledger", path: "/gl-ledger", roles: ["admin"] },
      { title: "Output PNL", path: "/output-pnl", roles: ["admin"] },
      { title: "Output BS", path: "/output-bs", roles: ["admin"] }
    ]
  },
  {
    title: "Cost Management",
    roles: ["admin", "manager"],
    children: [

      {
        title: "Cost Center",
        roles: ["admin", "manager"],
        children: [
          { title: "Create Cost Centers", path: "/cost-centers/create", roles: ["admin"] },
          { title: "List of Cost Centers", path: "/cost-centers/list", roles: ["admin", "manager"] },
          { title: "Create Basis of Allocation", path: "/basis-of-allocation", roles: ["admin"] },
        ]
      },
      {
        title: "Cost Group",
        roles: ["admin"],
        children: [
          { title: "Create Cost Group", path: "/cost-group/create", roles: ["admin"] },
          { title: "Create Cost Group with Cost Center", path: "/cost-group/cost-center", roles: ["admin"] },
          { title: "Cost Segment", path: "/cost-group/cost-segment", roles: ["admin"] },
          { title: "Cost Summary", path: "/cost-group/cost-summary", roles: ["admin"] },
        ]
      },
      {
        title: "Cost Statement",
        roles: ["admin", "manager"],
        children: [
          { title: "Cost B1", path: "/cost-statement/b1", roles: ["admin", "manager"] },
          { title: "Cost B2", path: "/cost-statement/b2", roles: ["admin", "manager"] },
        ]
      },
      {
        title: "Primary Allocation",
        roles: ["admin", "manager"],
        children: [
          { title: "Create Primary Allocation", path: "/primary-allocation", roles: ["admin", "manager"] },
          { title: "View Primary Allocation", path: "/primary-allocation/view", roles: ["admin", "manager"] },
        ]
      },
      {
        title: "secondary Allocation",
        roles: ["admin", "manager"],
        children: [
          { title: "Create Secondary Allocation", path: "/secondary-allocation", roles: ["admin", "manager"] },
          { title: "View Secondary Allocation", path: "/secondary-allocation/view", roles: ["admin", "manager"] },
        ]
      },

          {
        title: "Product Management",
        roles: ["admin", "manager"],
        children: [
          { title: "Item Master", path: "/item-master", roles: ["admin", "manager"] },
          { title: "Build Master", path: "/build-master", roles: ["admin", "manager"] },
          { title: "Cycle Time", path: "/cycle-time", roles: ["admin", "manager"] },
          { title: "Inventory Management", path: "/inventorymanagment", roles: ["admin", "manager"] },
          { title: "Absorption Base", path: "/absorption-base", roles: ["admin", "manager"] },
          { title: "Absorption of overheads of Products", path: "/absorption-of-overheads-of-products", roles: ["admin", "manager"] },
        ]
      },
      {
          title: "Reconciliation",
          path: "/reconciliation",
          roles: ["admin", "manager"]
        },
      {
        title: "Utility",
        roles: ["admin", "manager"],
        children: [
          { title: "Create Utility", path: "/utility", roles: ["admin", "manager"] },
          { title: "View Utility", path: "/utility/report", roles: ["admin", "manager"] },
        ]
      },
    ]
  },
  {
    title: "Reports",
    roles: ["admin", "manager", "user"],
    children: [
      {
        title: "Annexure",
        roles: ["admin", "manager"],
        children: [
          { title: "Annexure-A2", path: "/reports/annexure-a2", roles: ["admin", "manager"] },
          { title: "Annexure-D1", path: "/reports/annexure-d1", roles: ["admin", "manager"] },
          { title: "Annexure-D2", path: "/reports/annexure-d2", roles: ["admin", "manager"] },
          { title: "Annexure-D3", path: "/reports/annexure-d3", roles: ["admin", "manager"] },
          { title: "Annexure-D4", path: "/reports/annexure-d4", roles: ["admin", "manager"] },
          { title: "Annexure-D5", path: "/reports/annexure-d5", roles: ["admin", "manager"] }
        ]
      },
      {
        title: "GST",
        roles: ["admin", "manager"],
        children: [
          { title: "GST Output D6", path: "/reports/gst-output", roles: ["admin", "manager"] },
          { title: "GST Input", path: "/reports/gst-input", roles: ["admin", "manager"] }
        ]
      },
      {
        title: "Part",
        roles: ["admin", "user"],
        children: [
          { title: "Part-A1", path: "/reports/part-a1", roles: ["admin", "user"] },
          { title: "Part-A2", path: "/reports/part-a2", roles: ["admin", "user"] },
          { title: "Part-A3", path: "/reports/part-a3", roles: ["admin", "user"] },
          { title: "Part-A4", path: "/reports/part-a4", roles: ["admin", "user"] },
          { title: "Part-B1", path: "/reports/part-b1", roles: ["admin", "user"] },
          { title: "Part-B2", path: "/reports/part-b2", roles: ["admin", "user"] },
          { title: "Part-B2(A,B,C)", path: "/reports/part-b2abc", roles: ["admin", "user"] },
          { title: "Part-D1", path: "/reports/part-d1", roles: ["admin", "user"] },
          { title: "Part-D2", path: "/reports/part-d2", roles: ["admin", "user"] },
          { title: "Part-D3", path: "/reports/part-d3", roles: ["admin", "user"] },
          { title: "Part-D4", path: "/reports/part-d4", roles: ["admin", "user"] },
          { title: "Part-D5", path: "/reports/part-d5", roles: ["admin", "user"] },
          { title: "Part-D6", path: "/reports/part-d6", roles: ["admin", "user"] }
        ]
      }
    ]
  }
]

// ── Component ────────────────────────────────────────────────

const Sidebar = () => {
  const userRole = "admin"
  const navigate = useNavigate()
  const location = useLocation()

  const userid = localStorage.getItem('userid') || 'User'
  const cin = localStorage.getItem('cin') || 'N/A'
  const companyName = localStorage.getItem('company_name') || 'VRSA'

  const [isOpen, setIsOpen] = useState(false)
  const [openKeys, setOpenKeys] = useState<string[]>([])
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    navigate('/login')
  }

  const toggle = (key: string) => {
    setOpenKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  const handleLeafClick = (path: string) => {
    // Fresh start for filters when navigating from Sidebar
    localStorage.removeItem('selectedLocation')
    localStorage.removeItem('selectedPeriodFrom')
    localStorage.removeItem('selectedPeriodTo')
    localStorage.removeItem('selectedFinancialReporting')

    navigate(path)
    setIsOpen(false)
  }

  const renderMenu = (items: MenuItem[], parentKey = "", depth = 0) => {
    return items
      .filter(item => !item.roles || item.roles.includes(userRole))
      .map((item, index) => {
        const key = parentKey + index
        const isMenuExpanded = openKeys.includes(key)
        const isLeaf = !item.children
        const isActive = isLeaf && location.pathname === item.path

        return (
          <div key={key} className="mb-1">
            {isLeaf ? (
              // Leaf → navigate
              <Link
                to={item.path || "/"}
                onClick={() => handleLeafClick(item.path || "/")}
                className={`cursor-pointer px-2 py-2 rounded-md transition-colors flex items-center ${!isOpen ? 'justify-center' : ''
                  }
                  ${isActive
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                title={!isOpen ? item.title : ''}
              >
                {isOpen ? <span className="text-sm">{item.title}</span> : <span className="font-bold text-lg">{item.title.charAt(0)}</span>}
              </Link>
            ) : (
              // Parent → toggle children
              <div>
                <div
                  onClick={() => {
                    if (!isOpen) setIsOpen(true)
                    toggle(key)
                  }}
                  className={`cursor-pointer px-2 py-2 rounded-md font-medium
                    flex items-center transition-colors ${!isOpen ? 'justify-center' : 'justify-between'}
                    ${depth === 0
                      ? "text-white hover:bg-gray-700"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                    }`}
                  title={!isOpen ? item.title : ''}
                >
                  {isOpen ? <span className="text-sm">{item.title}</span> : <span className="font-bold text-lg">{item.title.charAt(0)}</span>}
                  {isOpen && <span className="text-gray-500 text-xs">{isMenuExpanded ? "▲" : "▼"}</span>}
                </div>

                {isMenuExpanded && isOpen && (
                  <div className="ml-3 mt-1 border-l border-gray-700 pl-2">
                    {renderMenu(item.children!, key + "-", depth + 1)}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen bg-gray-900 text-white shadow-2xl z-50 flex flex-col transition-all duration-300 ease-in-out ${isOpen ? "w-[250px]" : "w-[60px]"
          }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between overflow-hidden whitespace-nowrap">
          {isOpen && <h2 className="text-lg font-bold">{companyName} Dashboard</h2>}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`p-1 hover:bg-gray-700 rounded transition-colors ${!isOpen ? 'mx-auto' : ''}`}
            title="Toggle Menu"
          >
            {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        {/* Menu */}
        <div className="flex-1 overflow-y-auto p-2 overflow-x-hidden">
          {renderMenu(menuData)}
        </div>

        {/* Profile Section */}
        <div className="border-t border-gray-700 p-2 relative" ref={profileRef}>
          {isProfileOpen && (
            <div className="absolute bottom-full left-2 mb-2 w-56 bg-gray-800 rounded-lg shadow-lg border border-gray-700 overflow-hidden z-50">
              <div className="p-3 border-b border-gray-700">
                <p className="text-sm font-semibold text-white truncate">User: {userid}</p>
                <p className="text-xs text-gray-400 mt-1 truncate">CIN: {cin}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors flex items-center gap-2"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}

          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`w-full flex items-center p-2 rounded-md transition-colors hover:bg-gray-700 ${!isOpen ? 'justify-center' : 'justify-between'}`}
            title="Profile"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                <User size={18} />
              </div>
              {isOpen && (
                <div className="text-left overflow-hidden">
                  <p className="text-sm font-medium text-white truncate">{userid}</p>
                </div>
              )}
            </div>
          </button>
        </div>
      </div>
    </>
  )
}

export default Sidebar
