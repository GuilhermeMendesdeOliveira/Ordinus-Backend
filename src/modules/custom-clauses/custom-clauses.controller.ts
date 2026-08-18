import { Request, Response, NextFunction } from 'express';
import { customClausesService } from './custom-clauses.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const customClausesController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await customClausesService.list(req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const clause = await customClausesService.getById(id as string);
      sendSuccess(res, clause);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const clause = await customClausesService.create(req.body, req.user.sub);
      sendCreated(res, clause);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const clause = await customClausesService.update(id as string, req.body);
      sendSuccess(res, clause);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await customClausesService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },
};
