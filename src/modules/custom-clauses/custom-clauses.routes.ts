import { Router } from 'express';
import { customClausesController } from './custom-clauses.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { createCustomClauseSchema, updateCustomClauseSchema, listCustomClausesSchema } from './custom-clauses.validation.js';

const router = Router();

router.use(authMiddleware);

router.get('/', validate(listCustomClausesSchema, 'query'), customClausesController.list);
router.get('/:id', customClausesController.getById);
router.post('/', roleMiddleware('admin', 'advogado'), validate(createCustomClauseSchema), customClausesController.create);
router.put('/:id', roleMiddleware('admin', 'advogado'), validate(updateCustomClauseSchema), customClausesController.update);
router.delete('/:id', roleMiddleware('admin'), customClausesController.delete);

export default router;
