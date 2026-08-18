import { Router } from 'express';
import { templatesController } from './templates.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { createTemplateSchema, updateTemplateSchema } from './templates.validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET / - List templates (all authenticated users)
router.get('/', templatesController.list);

// GET /:id - Get template by ID (all authenticated users)
router.get('/:id', templatesController.getById);

// POST / - Create template (admin only)
router.post('/', roleMiddleware('admin'), validate(createTemplateSchema), templatesController.create);

// PUT /:id - Update template (admin only)
router.put('/:id', roleMiddleware('admin'), validate(updateTemplateSchema), templatesController.update);

// DELETE /:id - Delete template (admin only)
router.delete('/:id', roleMiddleware('admin'), templatesController.delete);

export default router;
