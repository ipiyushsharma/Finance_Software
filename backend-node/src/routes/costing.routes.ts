import { Router } from 'express';
import {
    getBasisAllocations,
    saveBasisAllocations,
    getBasisApportionment,
    saveBasisApportionment,
    getVariableParents,
    getVariableByHeadBase,
    getVariableByParent,
    saveVariableApportionment,
    savePrimaryAllocation,
    getPrimaryAllocationData,
    savePrimaryAllocationData,
    getGLCostingDistribution,
    saveGLCosting,
    getGLCosting,
    savePrimaryDistribution,
    getPrimaryDistribution,
    saveCostGroup,
    getCostGroup,
    saveCostGroupWithCostCenter,
    getCostGroupWithCostCenter,
    getGLLedgerMapping,
    saveCostSummary,
    getCostSummary,
    saveAbsorption,
    getAbsorption,
    saveAbsorptionBase,
    getAbsorptionBase,
    saveInventoryManagement,
    getInventoryManagement,
} from '../controllers/costing.controller';

const router = Router();

// Basis Allocation Routes
router.get('/basis-allocations/:cin', getBasisAllocations);
router.post('/save-basis-allocations', saveBasisAllocations);

// Basis Apportionment Routes
router.get('/basis-apportionment/:cin', getBasisApportionment);
router.post('/save-basis-apportionment', saveBasisApportionment);

// Variable Apportionment Routes
router.get('/variable-apportionment-parents/:cin', getVariableParents);
router.get('/variable-apportionment/:cin/:head/:base', getVariableByHeadBase);
router.post('/variable-apportionment-by-parent/:cin', getVariableByParent);
router.post('/save-variable-apportionment', saveVariableApportionment);

// Primary Allocation Routes
router.post('/save-primary-allocation', savePrimaryAllocation);
router.get('/get-primary-allocation-data/:cin', getPrimaryAllocationData);
router.post('/save-primary-allocation-data', savePrimaryAllocationData);

// GL Costing Routes
router.post('/save-gl-costing', saveGLCosting);
router.get('/get-gl-costing-distribution/:cin', getGLCostingDistribution);
router.get('/get-gl-costing/:cin', getGLCosting);


// Primary Distribution Routes
router.post('/save-primary-distribution', savePrimaryDistribution);
router.get('/get-primary-distribution/:cin', getPrimaryDistribution);

// Cost Group Routes
router.post('/save-cost-group', saveCostGroup);
router.get('/get-cost-group/:cin', getCostGroup);
router.post('/save-cost-group-with-cost-center', saveCostGroupWithCostCenter);
router.get('/get-cost-group-with-cost-center/:cin', getCostGroupWithCostCenter);
router.get('/get-gl-ledger-mapping/:cin', getGLLedgerMapping);

// Cost Summary Routes
router.get('/get-cost-summary/:cin', getCostSummary);
router.post('/save-cost-summary', saveCostSummary);
router.post('/save-absorption', saveAbsorption);
router.get('/get-absorption/:cin', getAbsorption);
router.post('/save-absorption-base', saveAbsorptionBase);
router.get('/get-absorption-base/:cin', getAbsorptionBase);
router.post('/save-inventory-management', saveInventoryManagement);
router.get('/get-inventory-management/:cin', getInventoryManagement);

export default router;