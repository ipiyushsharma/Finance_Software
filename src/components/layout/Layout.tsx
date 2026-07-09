// Path: src/components/layout/Layout.tsx
// ============================================================

import { Outlet, useLocation } from "react-router-dom"
import Sidebar from "./Sidebar"
import HomeButton from "./HomeButton"

const Layout = () => {
  const location = useLocation()
  const isDashboard = location.pathname === "/"

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden w-full relative">

      {/* Sidebar manages its own open/close state and backdrop */}
      <Sidebar />

      {/* Page Content */}
      {/* ml-[80px] leaves space for the 60px closed sidebar + 20px gap */}
      <div className="flex-1 h-full overflow-y-auto p-5 ml-[80px] transition-all duration-300">
        {!isDashboard && (
          <HomeButton onHome={() => {}} />
        )}
        <Outlet key={location.pathname} />
      </div>

    </div>
  )
}

export default Layout