import { Router } from 'express';
import { customBlocksController } from './custom-blocks.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { roleMiddleware } from '../../shared/middleware/role.js';
import { validate } from '../../shared/middleware/validate.js';
import { createCustomBlockSchema, updateCustomBlockSchema, listCustomBlocksSchema } from './custom-blocks.validation.js';

const router = Router();

router.use(authMiddleware);

router.get('/', validate(listCustomBlocksSchema, 'query'), customBlocksController.list);
router.get('/:id', customBlocksController.getById);
router.post('/', roleMiddleware('admin'), validate(createCustomBlockSchema), customBlocksController.create);
router.put('/:id', roleMiddleware('admin'), validate(updateCustomBlockSchema), customBlocksController.update);
router.delete('/:id', roleMiddleware('admin'), customBlocksController.delete);

export default router;
