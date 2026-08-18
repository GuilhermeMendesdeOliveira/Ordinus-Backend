import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service.js';
import { sendSuccess, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('[LOGIN] Dados recebidos:', JSON.stringify(req.body, null, 2));
      const result = await authService.login(req.body);
      console.log('[LOGIN] Resposta enviada:', JSON.stringify({ success: true, user: result.user }, null, 2));
      sendSuccess(res, result);
    } catch (error) {
      console.log('[LOGIN] Erro:', error);
      next(error);
    }
  },

  async portalLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.portalLogin(req.body);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh_token } = req.body;

      if (!refresh_token) {
        throw AppError.badRequest('Refresh token é obrigatório');
      }

      const tokens = await authService.refreshToken(refresh_token);
      sendSuccess(res, tokens);
    } catch (error) {
      next(error);
    }
  },

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      await authService.logout(req.user.sub);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async portalLogout(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      await authService.portalLogout(req.user.sub);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const user = await authService.getMe(req.user.sub);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  },

  async getPortalMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const client = await authService.getPortalMe(req.user.sub);
      sendSuccess(res, client);
    } catch (error) {
      next(error);
    }
  },

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const { current_password, new_password } = req.body;
      await authService.changePassword(req.user.sub, current_password, new_password);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },
};
