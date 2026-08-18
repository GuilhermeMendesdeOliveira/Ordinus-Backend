import { Request, Response, NextFunction } from 'express';
import { clientsService } from './clients.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';

export const clientsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await clientsService.list(req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const client = await clientsService.getById(id as string);
      sendSuccess(res, client);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const client = await clientsService.create(req.body);
      sendCreated(res, client);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const client = await clientsService.update(id as string, req.body);
      sendSuccess(res, client);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await clientsService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async getProcesses(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const processes = await clientsService.getProcesses(id as string);
      sendSuccess(res, processes);
    } catch (error) {
      next(error);
    }
  },

  async getContracts(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const contracts = await clientsService.getContracts(id as string);
      sendSuccess(res, contracts);
    } catch (error) {
      next(error);
    }
  },
};
