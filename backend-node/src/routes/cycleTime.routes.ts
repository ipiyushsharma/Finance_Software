import { Router } from 'express';
import { saveCycleTime, loadCycleTime } from '../controllers/cycleTime.controller';

const router = Router();

router.post('/save-cycle-time', saveCycleTime);
router.post('/load-cycle-time', loadCycleTime);

export default router;

