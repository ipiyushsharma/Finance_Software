import { Router } from 'express';
import {
    saveItemMaster,
    loadItemMaster,
    loadAllItemMaster,
    deleteAllItemMaster,
} from '../controllers/itemMaster.controller';

const router = Router();

router.post('/save-item-master', saveItemMaster);
router.post('/load-item-master', loadItemMaster);
router.post('/load-all-item-master', loadAllItemMaster);
router.post('/delete-all-item-master', deleteAllItemMaster);

export default router;

