import { Request, Response, NextFunction } from 'express';
import { templatesService } from './templates.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const templatesController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('[TEMPLATES] Listando templates...');
      const result = await templatesService.list(req.query as never);
      console.log('[TEMPLATES] Encontrados:', result.templates.length);
      sendSuccess(res, result.templates, 200, result.meta);
    } catch (error) {
      console.error('[TEMPLATES] Erro:', error);
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const template = await templatesService.getById(id as string);
      sendSuccess(res, template);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const template = await templatesService.create(req.body, req.user.sub);
      sendCreated(res, template);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const template = await templatesService.update(id as string, req.body);
      sendSuccess(res, template);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await templatesService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },
};
