import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { authRateLimit } from '../../shared/middleware/rateLimit.js';
import { portalLoginSchema, refreshTokenSchema } from './auth.validation.js';

const router = Router();

// Public routes
router.post('/login', authRateLimit, validate(portalLoginSchema), authController.portalLogin);
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);

// Protected routes (client portal)
router.post('/logout', authMiddleware, authController.portalLogout);
router.get('/me', authMiddleware, authController.getPortalMe);

export default router;
