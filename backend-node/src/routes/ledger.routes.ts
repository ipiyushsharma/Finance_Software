import { Router } from 'express';
import {
    saveLedgerMapping,
    getLedgerMappingList,
    getGLLedgerData,
} from '../controllers/ledger.controller';

const router = Router();

router.post('/save-ledger-mapping', saveLedgerMapping);
router.get('/get-ledger-mapping-list', getLedgerMappingList);
router.get('/get-gl-ledger-data', getGLLedgerData);

export default router;