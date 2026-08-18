import { Request, Response, NextFunction } from 'express';
import { portalService } from './portal.service.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { AppError } from '../../shared/utils/errors.js';

export const portalController = {
  // Dashboard
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const dashboard = await portalService.getDashboard(req.user.sub);
      sendSuccess(res, dashboard);
    } catch (error) {
      next(error);
    }
  },

  // Processes
  async listProcesses(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const result = await portalService.listProcesses(req.user.sub, req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getProcessById(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const { id } = req.params;
      const process = await portalService.getProcessById(req.user.sub, id as string);
      sendSuccess(res, process);
    } catch (error) {
      next(error);
    }
  },

  async getProcessMovements(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const { id } = req.params;
      const movements = await portalService.getProcessMovements(req.user.sub, id as string);
      sendSuccess(res, movements);
    } catch (error) {
      next(error);
    }
  },

  // Contracts
  async listContracts(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const result = await portalService.listContracts(req.user.sub, req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async getContractById(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const { id } = req.params;
      const contract = await portalService.getContractById(req.user.sub, id as string);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  async signContract(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const { id } = req.params;
      const contract = await portalService.signContract(req.user.sub, id as string);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  },

  // Notifications
  async listNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const result = await portalService.listNotifications(req.user.sub, req.query as never);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async markNotificationAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const { id } = req.params;
      const notification = await portalService.markNotificationAsRead(req.user.sub, id as string);
      sendSuccess(res, notification);
    } catch (error) {
      next(error);
    }
  },

  async markAllNotificationsAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const result = await portalService.markAllNotificationsAsRead(req.user.sub);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  },

  async getUnreadNotificationCount(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user?.sub) {
        throw AppError.unauthorized('Cliente não autenticado');
      }

      const result = await portalService.getUnreadNotificationCount(req.user.sub);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  },
};
