import { Request, Response, NextFunction } from 'express';
import { notificationsService } from './notifications.service.js';
import { sendSuccess } from '../../shared/utils/response.js';

export const notificationsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationsService.list(req.query as never);
      sendSuccess(res, result.notifications, 200, result.meta);
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const notification = await notificationsService.markAsRead(id as string);
      sendSuccess(res, notification);
    } catch (error) {
      next(error);
    }
  },

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const { recipient_type, recipient_id } = req.query as { recipient_type: 'user' | 'client'; recipient_id: string };
      const count = await notificationsService.markAllAsRead(recipient_type, recipient_id);
      sendSuccess(res, { count });
    } catch (error) {
      next(error);
    }
  },

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const { recipient_type, recipient_id } = req.query as { recipient_type: 'user' | 'client'; recipient_id: string };
      const count = await notificationsService.getUnreadCount(recipient_type, recipient_id);
      sendSuccess(res, { count });
    } catch (error) {
      next(error);
    }
  },
};
