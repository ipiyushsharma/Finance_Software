import { Router } from 'express';
import authRoutes from './auth.routes';
import companyRoutes from './company.routes';
import dashboardRoutes from './dashboard.routes';
import costingRoutes from './costing.routes';
import ledgerRoutes from './ledger.routes';
import reportsRoutes from './reports.routes';
import gstRoutes from './gst.routes';
import itemMasterRoutes from './itemMaster.routes';
import buildMasterRoutes from './buildMaster.routes';
import cycleTimeRoutes from './cycleTime.routes';
import deleteItemMasterRoutes from './deleteItemMaster.routes';

const router = Router();

// Auth Routes
router.use('/', authRoutes);

// Company Routes
router.use('/', companyRoutes);

// Dashboard Routes (plants only)
router.use('/', dashboardRoutes);

// Costing Routes
router.use('/', costingRoutes);

// Ledger Routes
router.use('/', ledgerRoutes);

// Reports Routes
router.use('/', reportsRoutes);

// GST Routes
router.use('/', gstRoutes);

// Product Management Routes
router.use('/', itemMasterRoutes);
router.use('/', buildMasterRoutes);
router.use('/', cycleTimeRoutes);
router.use('/', deleteItemMasterRoutes);

export default router;