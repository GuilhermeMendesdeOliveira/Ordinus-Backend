import { Router } from 'express';
import { usersController } from './users.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { createUserSchema, updateUserSchema } from './users.validation.js';

const router = Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

// GET / - List users
router.get('/', usersController.list);

// GET /:id - Get user by ID
router.get('/:id', usersController.getById);

// POST / - Create user
router.post('/', validate(createUserSchema), usersController.create);

// PUT /:id - Update user
router.put('/:id', validate(updateUserSchema), usersController.update);

// DELETE /:id - Delete user (soft delete)
router.delete('/:id', usersController.delete);

export default router;
