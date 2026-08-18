import { Router } from 'express';
import { clientsController } from './clients.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { ROLES } from '../../shared/constants/roles.js';
import {
  createClientSchema,
  updateClientSchema,
  listClientsSchema,
} from './clients.validation.js';

const router = Router();

// All authenticated routes
router.use(authMiddleware);

// GET / - list clients (all roles)
router.get('/', validate(listClientsSchema, 'query'), clientsController.list);

// GET /:id - get client by id (all roles)
router.get('/:id', clientsController.getById);

// POST / - create client (admin, advogado)
router.post(
  '/',
  roleMiddleware(ROLES.ADMIN, ROLES.ADVOGADO),
  validate(createClientSchema),
  clientsController.create
);

// PUT /:id - update client (admin, advogado)
router.put(
  '/:id',
  roleMiddleware(ROLES.ADMIN, ROLES.ADVOGADO),
  validate(updateClientSchema),
  clientsController.update
);

// DELETE /:id - soft delete client (admin only)
router.delete(
  '/:id',
  roleMiddleware(ROLES.ADMIN),
  clientsController.delete
);

// GET /:id/processes - list client's processes (all roles)
router.get('/:id/processes', clientsController.getProcesses);

// GET /:id/contracts - list client's contracts (all roles)
router.get('/:id/contracts', clientsController.getContracts);

export default router;
