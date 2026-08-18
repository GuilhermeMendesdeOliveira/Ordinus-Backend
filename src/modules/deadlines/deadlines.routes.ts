import { Router } from 'express';
import { deadlinesController } from './deadlines.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { createDeadlineSchema, updateDeadlineSchema } from './deadlines.validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET / - List deadlines (all authenticated users)
router.get('/', deadlinesController.list);

// GET /upcoming - Upcoming deadlines (MUST be before /:id)
router.get('/upcoming', deadlinesController.getUpcoming);

// GET /overdue - Overdue deadlines (MUST be before /:id)
router.get('/overdue', deadlinesController.getOverdue);

// GET /:id - Get deadline by ID (all authenticated users)
router.get('/:id', deadlinesController.getById);

// POST / - Create deadline (admin/advogado only)
router.post('/', roleMiddleware('admin', 'advogado'), validate(createDeadlineSchema), deadlinesController.create);

// PUT /:id - Update deadline (admin/advogado only)
router.put('/:id', roleMiddleware('admin', 'advogado'), validate(updateDeadlineSchema), deadlinesController.update);

// DELETE /:id - Delete deadline (admin only)
router.delete('/:id', roleMiddleware('admin'), deadlinesController.delete);

export default router;
