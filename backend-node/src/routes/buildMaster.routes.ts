import { Router } from 'express';
import { saveBuildMaster, loadBuildMaster } from '../controllers/buildMaster.controller';

const router = Router();

router.post('/save-build-master', saveBuildMaster);
router.post('/load-build-master', loadBuildMaster);

export default router;

