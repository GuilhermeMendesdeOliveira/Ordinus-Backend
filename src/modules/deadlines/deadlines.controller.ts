import { Request, Response, NextFunction } from 'express';
import { deadlinesService } from './deadlines.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';

export const deadlinesController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await deadlinesService.list(req.query as never);
      sendSuccess(res, result.deadlines, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deadline = await deadlinesService.getById(id as string);
      sendSuccess(res, deadline);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const deadline = await deadlinesService.create(req.body, req.user!.sub);
      sendCreated(res, deadline);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deadline = await deadlinesService.update(id as string, req.body);
      sendSuccess(res, deadline);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await deadlinesService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async getUpcoming(req: Request, res: Response, next: NextFunction) {
    try {
      const deadlines = await deadlinesService.getUpcoming();
      sendSuccess(res, deadlines);
    } catch (error) {
      next(error);
    }
  },

  async getOverdue(req: Request, res: Response, next: NextFunction) {
    try {
      const deadlines = await deadlinesService.getOverdue();
      sendSuccess(res, deadlines);
    } catch (error) {
      next(error);
    }
  },
};
