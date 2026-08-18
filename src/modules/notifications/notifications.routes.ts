import { Router } from 'express';
import { notificationsController } from './notifications.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { listNotificationsSchema } from './notifications.validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET / - List notifications
router.get('/', validate(listNotificationsSchema, 'query'), notificationsController.list);

// PATCH /read-all - Mark all notifications as read (MUST come before /:id/read)
router.patch('/read-all', notificationsController.markAllAsRead);

// GET /unread-count - Get unread count (MUST come before /:id/read)
router.get('/unread-count', notificationsController.getUnreadCount);

// PATCH /:id/read - Mark single notification as read
router.patch('/:id/read', notificationsController.markAsRead);

export default router;
