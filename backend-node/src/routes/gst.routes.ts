import { Router } from 'express';
import {
    saveGSTOutput,
    getGSTOutput,
    saveGSTInput,
    getGSTInput,
    saveUtility,
    getUtility,
    getUtilityTypes,
} from '../controllers/gst.controller';

const router = Router();

// GST Output Routes
router.post('/save-gst-output', saveGSTOutput);
router.get('/get-gst-output/:cin', getGSTOutput);

// GST Input Routes
router.post('/save-gst-input', saveGSTInput);
router.get('/get-gst-input/:cin', getGSTInput);

// Utility Routes
router.post('/save-utility', saveUtility);
router.get('/get-utility/:cin', getUtility);
router.get('/get-utility-types/:cin', getUtilityTypes);

export default router;
