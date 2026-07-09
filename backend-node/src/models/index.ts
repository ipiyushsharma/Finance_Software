import sequelize from '../config/database';

// Auth
import User from './auth/User';

// Company
import GeneralInformation from './company/GeneralInformation';
import Director from './company/Director';
import Plant from './company/Plant';

// Dashboard
import DashboardSelections from './dashboard/DashboardSelections';

// Costing
import CostManagement from './costing/CostManagement';
import BasisOfAllocation from './costing/BasisOfAllocation';
import BasisOfApportionment from './costing/BasisOfApportionment';
import VariableOfApportionment from './costing/VariableOfApportionment';
import PrimaryAllocation from './costing/PrimaryAllocation';
import PrimaryAllocationData from './costing/PrimaryAllocationData';
import GLCosting from './costing/GLCosting';
import PrimaryDistribution from './costing/PrimaryDistribution';
import CostGroup from './costing/CostGroup';
import CostGroupWithCostCenter from './costing/CostGroupWithCostCenter';
import SecondaryCalculation from './costing/SecondaryCalculation';
import CostSummary from './costing/CostSummary';
import Absorption from './costing/Absorption';
import AbsorptionBase from './costing/AbsorptionBase';
import InventoryManagement from './costing/InventoryManagement';
import CostB1 from './costing/CostB1';
import CostB2 from './costing/CostB2';

// Financial
import GLLedgerMapping from './financial/GLLedgerMapping';
import HeadingMaster from './financial/HeadingMaster';
import BalanceSheetData from './financial/BalanceSheetData';
import ProfitLoss from './financial/ProfitLoss';
import ItemMaster from './financial/ItemMaster';
import BuildMaster from './financial/BuildMaster';
import CycleTime from './financial/CycleTime';

// Annexures
import AnnexureA2 from './annexures/AnnexureA2';
import AnnexureD1 from './annexures/AnnexureD1';
import AnnexureD2 from './annexures/AnnexureD2';
import AnnexureD3 from './annexures/AnnexureD3';
import AnnexureD4 from './annexures/AnnexureD4';
import AnnexureD5 from './annexures/AnnexureD5';
import PartB1 from './annexures/PartB1';

// GST
import GSTOutput from './gst/GSTOutput';
import GSTInput from './gst/GSTInput';
import UtilityStatement from './gst/UtilityStatement';

// ==============================
// Associations
// ==============================

// Company → Directors
GeneralInformation.hasMany(Director, { foreignKey: 'company_id', as: 'directors' });
Director.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// Company → Plants
GeneralInformation.hasMany(Plant, { foreignKey: 'company_id', as: 'plants' });
Plant.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// Company → Cost Centers
GeneralInformation.hasMany(CostManagement, { foreignKey: 'company_id', as: 'cost_centers' });
CostManagement.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// Company → Basis Allocations
GeneralInformation.hasMany(BasisOfAllocation, { foreignKey: 'company_id', as: 'basis_allocations' });
BasisOfAllocation.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// CostManagement → Basis Allocations
CostManagement.hasMany(BasisOfAllocation, { foreignKey: 'cost_center_id' });
BasisOfAllocation.belongsTo(CostManagement, { foreignKey: 'cost_center_id' });

// Company → Basis Apportionment
GeneralInformation.hasMany(BasisOfApportionment, { foreignKey: 'company_id', as: 'basis_apportionment' });
BasisOfApportionment.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// BasisOfAllocation → Basis Apportionment
BasisOfAllocation.hasMany(BasisOfApportionment, { foreignKey: 'basis_allocation_id' });
BasisOfApportionment.belongsTo(BasisOfAllocation, { foreignKey: 'basis_allocation_id' });

// Company → Variable Apportionment
GeneralInformation.hasMany(VariableOfApportionment, { foreignKey: 'company_id', as: 'variable_apportionment' });
VariableOfApportionment.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// Company → Primary Allocation
GeneralInformation.hasMany(PrimaryAllocation, { foreignKey: 'company_id', as: 'primary_allocations' });
PrimaryAllocation.belongsTo(GeneralInformation, { foreignKey: 'company_id' });

// ==============================
// Exports
// ==============================

export {
    sequelize,
    User,
    GeneralInformation,
    Director,
    Plant,
    DashboardSelections,
    CostManagement,
    BasisOfAllocation,
    BasisOfApportionment,
    VariableOfApportionment,
    PrimaryAllocation,
    PrimaryAllocationData,
    GLCosting,
    PrimaryDistribution,
    SecondaryCalculation,
    CostGroup,
    CostGroupWithCostCenter,
    CostSummary,
    Absorption,
    AbsorptionBase,
    InventoryManagement,
    CostB1,
    CostB2,
    GLLedgerMapping,
    HeadingMaster,
    BalanceSheetData,
    ProfitLoss,
    ItemMaster,
    BuildMaster,
    CycleTime,
    AnnexureA2,
    AnnexureD1,
    AnnexureD2,
    AnnexureD3,
    AnnexureD4,
    AnnexureD5,
    PartB1,
    GSTOutput,
    GSTInput,
    UtilityStatement,
};