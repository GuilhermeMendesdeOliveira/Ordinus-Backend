import { Request, Response, NextFunction } from 'express';
import { customBlocksService } from './custom-blocks.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const customBlocksController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await customBlocksService.list(req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const block = await customBlocksService.getById(id as string);
      sendSuccess(res, block);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const block = await customBlocksService.create(req.body, req.user.sub);
      sendCreated(res, block);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const block = await customBlocksService.update(id as string, req.body);
      sendSuccess(res, block);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await customBlocksService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },
};
