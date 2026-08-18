import { Request, Response, NextFunction } from 'express';
import { usersService } from './users.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';

export const usersController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await usersService.list(req.query as never);
      sendSuccess(res, result.users, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const user = await usersService.getById(id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.create(req.body);
      sendCreated(res, user);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      const user = await usersService.update(id, req.body);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      await usersService.delete(id);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },
};
