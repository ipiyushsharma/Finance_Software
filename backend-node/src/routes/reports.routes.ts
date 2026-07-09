import { Router } from 'express';
import {
    saveBalanceSheet,
    getBalanceSheetList,
    savePNL,
    getPNLList,
    saveAnnexureA2,
    getAnnexureA2,
    saveAnnexureD1,
    getAnnexureD1,
    saveAnnexureD2,
    getAnnexureD2,
    saveAnnexureD3,
    getAnnexureD3,
    saveAnnexureD4,
    getAnnexureD4,
    saveAnnexureD5,
    getAnnexureD5,
    savePartB1,
    getPartB1,
    saveCostB1,
    getCostB1,
    saveCostB2,
    getCostB2,
} from '../controllers/reports.controller';

const router = Router();

// Balance Sheet Routes
router.post('/save-balance-sheet', saveBalanceSheet);
router.get('/balance-sheet-list', getBalanceSheetList);

// P&L Routes
router.post('/save-pnl', savePNL);
router.get('/pnl-list', getPNLList);

// Annexure A2 Routes
router.post('/save-annexure-a2', saveAnnexureA2);
router.get('/get-annexure-a2/:cin', getAnnexureA2);

// Annexure D1 Routes
router.post('/save-annexure-d1', saveAnnexureD1);
router.get('/get-annexure-d1/:cin', getAnnexureD1);

// Annexure D2 Routes
router.post('/save-annexure-d2', saveAnnexureD2);
router.get('/get-annexure-d2/:cin', getAnnexureD2);

// Annexure D3 Routes
router.post('/save-annexure-d3', saveAnnexureD3);
router.get('/get-annexure-d3/:cin', getAnnexureD3);

// Annexure D4 Routes
router.post('/save-annexure-d4', saveAnnexureD4);
router.get('/get-annexure-d4/:cin', getAnnexureD4);

// Annexure D5 Routes
router.post('/save-annexure-d5', saveAnnexureD5);
router.get('/get-annexure-d5/:cin', getAnnexureD5);

// Part B1 Routes
router.post('/save-part-b1', savePartB1);
router.get('/get-part-b1/:cin', getPartB1);

// Cost B1 Routes
router.post('/save-cost-b1', saveCostB1);
router.get('/get-cost-b1/:cin', getCostB1);

// Cost B2 Routes
router.post('/save-cost-b2', saveCostB2);
router.get('/get-cost-b2/:cin', getCostB2);

export default router;