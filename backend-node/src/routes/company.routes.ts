import { Router } from 'express';
import {
    getCompanyInfo,
    saveCompanyInfo,
    getCompanies,
    saveCostCenters,
    getCostCentersByHead,
    getFilteredCostCenters,
} from '../controllers/company.controller';

const router = Router();

router.get('/company-info/:cin', getCompanyInfo);
router.post('/save-company-info', saveCompanyInfo);
router.get('/companies/:cin', getCompanies);
router.post('/save-cost-centers', saveCostCenters);
router.get('/cost-centers/:cin/:head', getCostCentersByHead);
router.get('/filtered-cost-centers/:cin', getFilteredCostCenters);

export default router;