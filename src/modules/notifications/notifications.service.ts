import { Op } from 'sequelize';
import { Notification } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { ListNotificationsInput } from './notifications.validation.js';
import type { PaginationMeta } from '../../shared/utils/pagination.js';

export const notificationsService = {
  async list(filters: ListNotificationsInput) {
    const { page, limit, recipient_type, recipient_id, type, read } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    const where: Record<string, unknown> = {};

    if (recipient_type) {
      where.recipient_type = recipient_type;
    }

    if (recipient_id) {
      where.recipient_id = recipient_id;
    }

    if (type) {
      where.type = type;
    }

    if (read !== undefined) {
      where.read = read;
    }

    const { rows, count } = await Notification.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: normalizedLimit,
      offset,
    });

    const meta: PaginationMeta = getPaginationMeta(count, page, normalizedLimit);

    return { notifications: rows, meta };
  },

  async markAsRead(id: string) {
    const notification = await Notification.findByPk(id);

    if (!notification) {
      throw AppError.notFound('Notificação');
    }

    await notification.update({ read: true });

    return notification;
  },

  async markAllAsRead(recipientType: 'user' | 'client', recipientId: string) {
    const [count] = await Notification.update(
      { read: true },
      {
        where: {
          recipient_type: recipientType,
          recipient_id: recipientId,
          read: false,
        },
      }
    );

    return count;
  },

  async getUnreadCount(recipientType: 'user' | 'client', recipientId: string) {
    const count = await Notification.count({
      where: {
        recipient_type: recipientType,
        recipient_id: recipientId,
        read: false,
      },
    });

    return count;
  },
};
