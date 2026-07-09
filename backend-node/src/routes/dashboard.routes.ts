import { Router } from 'express';
import {
    saveDashboardSelections,
    getDashboardSelections,
    getPlants,
    getPlantsForGLLedger,
    getDashboardSelectionsForGLLedger,
} from '../controllers/dashboard.controller';

const router = Router();

router.post('/save-dashboard-selections', saveDashboardSelections);
router.get('/get-dashboard-selections/:cin', getDashboardSelections);
router.get('/plants/:cin', getPlants);
router.get('/get-plants-for-gl-ledger/:cin', getPlantsForGLLedger);
router.get('/get-dashboard-selections-for-gl-ledger/:cin', getDashboardSelectionsForGLLedger);

export default router;