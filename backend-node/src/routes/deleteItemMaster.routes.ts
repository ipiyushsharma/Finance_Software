import { Router } from 'express';
import { deleteItemsFromMaster } from '../controllers/deleteItemMaster.controller';

const router = Router();

router.post('/delete-items-from-master', deleteItemsFromMaster);

export default router;

