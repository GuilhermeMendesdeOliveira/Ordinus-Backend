import { Router } from 'express';
import { dashboardController } from './dashboard.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';

const router = Router();

// All authenticated routes (any role)
router.use(authMiddleware);

// GET /kpis - dashboard KPI summary
router.get('/kpis', dashboardController.getKpis);

// GET /recent-clients - last 5 clients
router.get('/recent-clients', dashboardController.getRecentClients);

// GET /process-distribution - processes grouped by area
router.get('/process-distribution', dashboardController.getProcessDistribution);

// GET /upcoming-activities - next 5 pending deadlines
router.get('/upcoming-activities', dashboardController.getUpcomingActivities);

export default router;
