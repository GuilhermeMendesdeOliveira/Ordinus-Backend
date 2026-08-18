import { Request, Response, NextFunction } from 'express';
import { processesService } from './processes.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const processesController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await processesService.list(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const process = await processesService.getById(id as string);
      sendSuccess(res, process);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('[CREATE PROCESS] Dados recebidos:', JSON.stringify(req.body, null, 2));
      const process = await processesService.create(req.body);
      sendCreated(res, process);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const process = await processesService.update(id as string, req.body);
      sendSuccess(res, process);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await processesService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async getDocuments(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const documents = await processesService.getDocuments(id as string);
      sendSuccess(res, documents);
    } catch (error) {
      next(error);
    }
  },

  async getMovements(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const movements = await processesService.getMovements(id as string);
      sendSuccess(res, movements);
    } catch (error) {
      next(error);
    }
  },

  async addMovement(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const { id } = req.params;
      const movement = await processesService.addMovement(id as string, req.body);
      sendCreated(res, movement);
    } catch (error) {
      next(error);
    }
  },
};
