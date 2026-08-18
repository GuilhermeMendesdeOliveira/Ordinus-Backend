import { Router } from 'express';
import { processesController } from './processes.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  createProcessSchema,
  updateProcessSchema,
  listProcessesSchema,
  createMovementSchema,
} from './processes.validation.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// List processes (all roles)
router.get('/', validate(listProcessesSchema, 'query'), processesController.list);

// Get process by ID (all roles)
router.get('/:id', processesController.getById);

// Create process (admin/advogado)
router.post(
  '/',
  roleMiddleware(ROLES.ADMIN, ROLES.ADVOGADO),
  validate(createProcessSchema),
  processesController.create,
);

// Update process (admin/advogado)
router.put(
  '/:id',
  roleMiddleware(ROLES.ADMIN, ROLES.ADVOGADO),
  validate(updateProcessSchema),
  processesController.update,
);

// Delete (soft) process (admin only)
router.delete('/:id', roleMiddleware(ROLES.ADMIN), processesController.delete);

// Get process documents (all roles)
router.get('/:id/documents', processesController.getDocuments);

// Get process movements (all roles)
router.get('/:id/movements', processesController.getMovements);

// Add movement to process (admin/advogado)
router.post(
  '/:id/movements',
  roleMiddleware(ROLES.ADMIN, ROLES.ADVOGADO),
  validate(createMovementSchema),
  processesController.addMovement,
);

export default router;
