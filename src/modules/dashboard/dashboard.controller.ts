import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service.js';
import { sendSuccess } from '../../shared/utils/response.js';

export const dashboardController = {
  async getKpis(_req: Request, res: Response, next: NextFunction) {
    try {
      const kpis = await dashboardService.getKpis();
      sendSuccess(res, kpis);
    } catch (error) {
      next(error);
    }
  },

  async getRecentClients(_req: Request, res: Response, next: NextFunction) {
    try {
      const clients = await dashboardService.getRecentClients();
      sendSuccess(res, clients);
    } catch (error) {
      next(error);
    }
  },

  async getProcessDistribution(_req: Request, res: Response, next: NextFunction) {
    try {
      const distribution = await dashboardService.getProcessDistribution();
      sendSuccess(res, distribution);
    } catch (error) {
      next(error);
    }
  },

  async getUpcomingActivities(_req: Request, res: Response, next: NextFunction) {
    try {
      const activities = await dashboardService.getUpcomingActivities();
      sendSuccess(res, activities);
    } catch (error) {
      next(error);
    }
  },
};
