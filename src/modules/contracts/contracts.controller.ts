import { Request, Response, NextFunction } from 'express';
import { contractsService } from './contracts.service.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const contractsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contractsService.list(req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const contract = await contractsService.getById(id as string);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const contract = await contractsService.create(req.body, req.user.sub);
      sendCreated(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const contract = await contractsService.update(id as string, req.body);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await contractsService.delete(id as string);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const contract = await contractsService.updateStatus(id as string, status);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async sendToClient(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Usuário não autenticado');
      }

      const { id } = req.params;
      const contract = await contractsService.sendToClient(id as string, req.user.sub);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async sign(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { signed_by_client_id } = req.body;
      const contract = await contractsService.sign(id as string, signed_by_client_id);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async generatePdf(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const pdf = await contractsService.generatePdf(id as string);
      sendSuccess(res, { pdf_url: pdf });
    } catch (error) {
      next(error);
    }
  },
};
