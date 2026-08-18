import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authMiddleware } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { authRateLimit } from '../../shared/middleware/rateLimit.js';
import {
  loginSchema,
  portalLoginSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from './auth.validation.js';

const router = Router();

// Public routes
router.post('/login', authRateLimit, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);

// Protected routes (staff)
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getMe);
router.put('/password', authMiddleware, validate(changePasswordSchema), authController.changePassword);

export default router;
