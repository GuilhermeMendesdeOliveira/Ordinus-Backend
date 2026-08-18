import { Router } from 'express';
import { contractsController } from './contracts.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  createContractSchema,
  updateContractSchema,
  listContractsSchema,
  updateStatusSchema,
  signContractSchema,
} from './contracts.validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET / - list contracts (all roles)
router.get('/', validate(listContractsSchema, 'query'), contractsController.list);

// GET /:id - get contract by id (all roles)
router.get('/:id', contractsController.getById);

// POST / - create contract (admin, advogado)
router.post('/', roleMiddleware('admin', 'advogado'), validate(createContractSchema), contractsController.create);

// PUT /:id - update contract (admin, advogado)
router.put('/:id', roleMiddleware('admin', 'advogado'), validate(updateContractSchema), contractsController.update);

// DELETE /:id - delete contract (admin only)
router.delete('/:id', roleMiddleware('admin'), contractsController.delete);

// PATCH /:id/status - update contract status (admin, advogado)
router.patch('/:id/status', roleMiddleware('admin', 'advogado'), validate(updateStatusSchema), contractsController.updateStatus);

// POST /:id/send - send contract to client (admin, advogado)
router.post('/:id/send', roleMiddleware('admin', 'advogado'), contractsController.sendToClient);

// POST /:id/sign - sign contract (all roles)
router.post('/:id/sign', validate(signContractSchema), contractsController.sign);

// GET /:id/pdf - generate PDF (all roles)
router.get('/:id/pdf', contractsController.generatePdf);

export default router;
