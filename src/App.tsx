// Path: src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Layout from "./components/layout/Layout"
import Dashboard from "./pages/Dashboard/index"
import Register from "./components/user/Register"
import Login from "./components/user/Login"
import GeneralInfo from "./pages/GeneralInfo/index"
import GLLedger from "./pages/GLLedger/index"
import BalanceSheet from "./pages/BalanceSheet/index"
import PNL from "./pages/PNL/index"
import NotesToAccounts from "./pages/NotesToAccounts/index"
import BalanceSheetNotes from "./pages/BalanceSheetNotes"
import CostCenters from "./pages/CostCenters/index"
import CostCenterList from "./pages/CostCenters/CostCenterList"
import BasisOfAllocation from "./pages/BasisOfAllocation/index"
import VariableOfApportion from "./pages/VariableOfApportion/index"
import BasisOfApportionment from "./pages/BasisOfApportionment/index"
import PrimaryAllocation from "./pages/PrimaryAllocation/index"
import PrimaryCalculation from "./pages/PrimaryAllocation/sections/PrimaryCalculation/index"
import PrimaryAllocationView from "./pages/PrimaryAllocationView/index"
import SecondaryAllocationView from "./pages/SecondaryAllocationView/index"
import CostGroup from "./pages/CostGroup/index"
import CostGroupWithCostCenter from "./pages/CostGroupWithCostCenter"
import CostSegment from "./pages/CostSegment"
import CostSummary from "./pages/CostSummary"
import Reconciliation from "./pages/Reconciliation"
import CostB1 from "./pages/CostB1"
import CostB2 from "./pages/CostB2"
import SecondaryAllocation from './pages/SecondaryAllocation'
import SecondaryCalculation from './pages/SecondaryCalculation'
import AnnexureA2 from "./pages/AnnexureA2"
import AnnexureD1 from "./pages/AnnexureD1"
import AnnexureD2 from "./pages/AnnexureD2"
import AnnexureD3 from "./pages/AnnexureD3"
import AnnexureD5 from "./pages/AnnexureD5"
import GSTOutput from "./pages/GSTOutput"
import GSTInput from "./pages/GSTInput"
import PartA1 from "./pages/PartA1"
import PartA2 from "./pages/PartA2"
import PartA3 from "./pages/PartA3"
import PartA4 from "./pages/PartA4"
import PartB1 from "./pages/PartB1"
import PartB2 from "./pages/PartB2"
import PartB2ABC from "./pages/PartB2ABC"
import PartD1 from "./pages/PartD1"
import PartD2 from "./pages/PartD2"
import PartD3 from "./pages/PartD3"
import PartD4 from "./pages/PartD4"
import PartD5 from "./pages/PartD5"
import PartD6 from "./pages/PartD6"
import Utility from "./pages/Utility"
import UtilityReport from './pages/Utility/report'
import ItemMaster from "./pages/ItemMaster"
import BuildMaster from "./pages/BuildMaster"
import CycleTime from "./pages/CycleTime"

import AbsorptionOfOverheadsOfProducts from "./pages/AbsorptionOfOverheadsOfProducts"
import InventoryManagement from "./pages/InventoryManagement"
import AbsorptionBase from "./pages/AbsorptionBase"
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = !!localStorage.getItem('userid');
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = !!localStorage.getItem('userid');
  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />

          <Route path="general-info" element={<GeneralInfo />} />
          <Route path="gl-ledger" element={<GLLedger />} />
          <Route path="output-bs" element={<BalanceSheet />} />
          <Route path="balance-sheet" element={<BalanceSheet />} />
          <Route path="output-pnl" element={<PNL />} />
          <Route path="notes-to-accounts" element={<NotesToAccounts />} />
          <Route path="balance-sheet-notes" element={<BalanceSheetNotes />} />
          <Route path="cost-centers/create" element={<CostCenters />} />
          <Route path="cost-centers/list" element={<CostCenterList />} />
          <Route path="basis-of-allocation" element={<BasisOfAllocation />} />
          <Route path="basis-of-allocation/variable" element={<VariableOfApportion />} />
          <Route path="basis-of-apportionment" element={<BasisOfApportionment />} />
          <Route path="primary-allocation" element={<PrimaryAllocation />} />
          <Route path="primary-allocation/calculate" element={<PrimaryCalculation />} />
          <Route path="/secondary-allocation" element={<SecondaryAllocation />} />
          <Route path="/secondary-allocation/calculate" element={<SecondaryCalculation />} />
          <Route path="/secondary-allocation/view" element={<SecondaryAllocationView />} />
          <Route path="primary-allocation/view" element={<PrimaryAllocationView />} />
          <Route path="cost-group" element={<Navigate to="/cost-group/create" replace />} />
          <Route path="cost-group/create" element={<CostGroup />} />
          <Route path="cost-group/cost-center" element={<CostGroupWithCostCenter />} />
          <Route path="cost-group/cost-segment" element={<CostSegment />} />
          <Route path="cost-group/cost-summary" element={<CostSummary />} />
          <Route path="reconciliation" element={<Reconciliation />} />
          <Route path="cost-statement/b1" element={<CostB1 />} />
          <Route path="cost-statement/b2" element={<CostB2 />} />
          <Route path="reports/annexure-a2" element={<AnnexureA2 />} />
          <Route path="reports/annexure-d1" element={<AnnexureD1 />} />
          <Route path="reports/annexure-d2" element={<AnnexureD2 />} />
          <Route path="reports/annexure-d3" element={<AnnexureD3 />} />
          <Route path="reports/annexure-d5" element={<AnnexureD5 />} />
          <Route path="reports/gst-output" element={<GSTOutput />} />
          <Route path="reports/gst-input" element={<GSTInput />} />
          <Route path="reports/part-a1" element={<PartA1 />} />
          <Route path="reports/part-a2" element={<PartA2 />} />
          <Route path="reports/part-a3" element={<PartA3 />} />
          <Route path="reports/part-a4" element={<PartA4 />} />
          <Route path="reports/part-b1" element={<PartB1 />} />
          <Route path="reports/part-b2" element={<PartB2 />} />
          <Route path="reports/part-b2abc" element={<PartB2ABC />} />
          <Route path="reports/part-d1" element={<PartD1 />} />
          <Route path="reports/part-d2" element={<PartD2 />} />
          <Route path="reports/part-d3" element={<PartD3 />} />
          <Route path="reports/part-d4" element={<PartD4 />} />
          <Route path="reports/part-d5" element={<PartD5 />} />
          <Route path="reports/part-d6" element={<PartD6 />} />
          <Route path="utility" element={<Utility />} />
          <Route path="/utility/report" element={<UtilityReport />} />
          <Route path="item-master" element={<ItemMaster />} />
          <Route path="build-master" element={<BuildMaster />} />
          <Route path="cycle-time" element={<CycleTime />} />
          <Route path="absorption-base" element={<AbsorptionBase />} />
          <Route path="absorption-of-overheads-of-products" element={<AbsorptionOfOverheadsOfProducts />} />
          <Route path="inventorymanagment" element={<InventoryManagement />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App