import { Router } from 'express';
import { portalController } from './portal.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  listPortalProcessesSchema,
  listPortalContractsSchema,
  listPortalNotificationsSchema,
} from './portal.validation.js';

const router = Router();

// All portal routes require authentication
router.use(authMiddleware);

// Dashboard
router.get('/dashboard', portalController.getDashboard);

// Processes
router.get('/processes', validate(listPortalProcessesSchema, 'query'), portalController.listProcesses);
router.get('/processes/:id', portalController.getProcessById);
router.get('/processes/:id/movements', portalController.getProcessMovements);

// Contracts
router.get('/contracts', validate(listPortalContractsSchema, 'query'), portalController.listContracts);
router.get('/contracts/:id', portalController.getContractById);
router.post('/contracts/:id/sign', portalController.signContract);

// Notifications
router.get('/notifications', validate(listPortalNotificationsSchema, 'query'), portalController.listNotifications);
router.patch('/notifications/:id/read', portalController.markNotificationAsRead);
router.patch('/notifications/read-all', portalController.markAllNotificationsAsRead);
router.get('/notifications/unread-count', portalController.getUnreadNotificationCount);

export default router;
