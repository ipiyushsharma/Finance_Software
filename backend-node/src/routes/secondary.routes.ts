import { Router } from 'express';
import {
    getSavedPrimaryDistribution,
    getSavedSecondaryParents,
    getSecondaryCalculation,
    saveSecondaryCalculation,
    saveSecondaryDistribution,
    getSecondaryDistribution,
} from '../controllers/secondary.controller';

const router = Router();

// Secondary Allocation Routes
router.get('/get-saved-primary-distribution', getSavedPrimaryDistribution);
router.get('/get-saved-secondary-parents', getSavedSecondaryParents);

// Secondary Calculation Routes
router.get('/get-secondary-calculation/:cin', getSecondaryCalculation);
router.post('/save-secondary-calculation', saveSecondaryCalculation);
router.post('/save-secondary-distribution', saveSecondaryDistribution);
router.get('/get-secondary-distribution/:cin', getSecondaryDistribution);

export default router;