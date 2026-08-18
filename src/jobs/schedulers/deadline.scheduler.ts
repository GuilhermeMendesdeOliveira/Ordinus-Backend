import { Op } from 'sequelize';
import { Deadline, Process, Client, User, Notification } from '../../database/models/index.js';
import { logger } from '../../shared/utils/logger.js';
import { emailService } from '../../shared/utils/email.js';
import { wsManager } from '../../websocket/ws.server.js';
import { v4 as uuidv4 } from 'uuid';

export async function checkDeadlines(): Promise<{
  upcoming: number;
  overdue: number;
  notificationsSent: number;
}> {
  logger.info('Starting deadline check...');

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  // Find upcoming deadlines (next 7 days, not notified)
  const upcomingDeadlines = await Deadline.findAll({
    where: {
      status: 'pendente',
      notified: false,
      due_date: {
        [Op.between]: [now, sevenDaysFromNow],
      },
    },
    include: [
      {
        model: Process,
        as: 'process',
        attributes: ['id', 'process_number', 'assigned_user_id'],
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email'],
          },
        ],
      },
    ],
  });

  // Find overdue deadlines (past due, not notified)
  const overdueDeadlines = await Deadline.findAll({
    where: {
      status: 'pendente',
      notified: false,
      due_date: {
        [Op.lt]: now,
      },
    },
    include: [
      {
        model: Process,
        as: 'process',
        attributes: ['id', 'process_number', 'assigned_user_id'],
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'email'],
          },
        ],
      },
    ],
  });

  let notificationsSent = 0;

  // Process upcoming deadlines
  for (const deadline of upcomingDeadlines) {
    try {
      const process = (deadline as any).process;
      const client = process?.client;
      const assignedUserId = process?.assigned_user_id;

      const daysRemaining = Math.ceil(
        (new Date(deadline.due_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Create notification for assigned user
      if (assignedUserId) {
        await Notification.create({
          id: uuidv4(),
          recipient_type: 'user',
          recipient_id: assignedUserId,
          type: 'deadline',
          title: 'Prazo se aproximando',
          message: `O prazo "${deadline.title}" vence em ${daysRemaining} dias. Processo: ${process.process_number}`,
          link: `/processos/${process.id}`,
        });

        // Send WebSocket notification
        wsManager.notifyDeadlineWarning(assignedUserId, {
          id: deadline.id,
          title: deadline.title,
          dueDate: deadline.due_date,
          daysRemaining,
          processNumber: process.process_number,
        });

        // Send email
        if (client?.email) {
          await emailService.sendTemplate('deadline-reminder', client.email, {
            userName: client.name,
            deadlineTitle: deadline.title,
            processNumber: process.process_number,
            dueDate: new Date(deadline.due_date).toLocaleDateString('pt-BR'),
            daysRemaining: daysRemaining.toString(),
          });
        }

        notificationsSent++;
      }

      // Mark as notified
      await deadline.update({ notified: true });
    } catch (error) {
      logger.error({ error, deadlineId: deadline.id }, 'Failed to process upcoming deadline');
    }
  }

  // Process overdue deadlines
  for (const deadline of overdueDeadlines) {
    try {
      const process = (deadline as any).process;
      const client = process?.client;
      const assignedUserId = process?.assigned_user_id;

      const daysOverdue = Math.ceil(
        (now.getTime() - new Date(deadline.due_date).getTime()) / (1000 * 60 * 60 * 24)
      );

      // Update status to overdue
      await deadline.update({ status: 'atrasado' });

      // Create notification for assigned user
      if (assignedUserId) {
        await Notification.create({
          id: uuidv4(),
          recipient_type: 'user',
          recipient_id: assignedUserId,
          type: 'deadline',
          title: '⚠️ Prazo vencido',
          message: `O prazo "${deadline.title}" está vencido há ${daysOverdue} dias! Processo: ${process.process_number}`,
          link: `/processos/${process.id}`,
        });

        // Send WebSocket notification
        wsManager.notifyDeadlineOverdue(assignedUserId, {
          id: deadline.id,
          title: deadline.title,
          dueDate: deadline.due_date,
          daysOverdue,
          processNumber: process.process_number,
        });

        // Send email
        if (client?.email) {
          await emailService.sendTemplate('deadline-overdue', client.email, {
            userName: client.name,
            deadlineTitle: deadline.title,
            processNumber: process.process_number,
            dueDate: new Date(deadline.due_date).toLocaleDateString('pt-BR'),
            daysOverdue: daysOverdue.toString(),
          });
        }

        notificationsSent++;
      }

      // Mark as notified
      await deadline.update({ notified: true });
    } catch (error) {
      logger.error({ error, deadlineId: deadline.id }, 'Failed to process overdue deadline');
    }
  }

  logger.info(
    { upcoming: upcomingDeadlines.length, overdue: overdueDeadlines.length, notificationsSent },
    'Deadline check completed'
  );

  return {
    upcoming: upcomingDeadlines.length,
    overdue: overdueDeadlines.length,
    notificationsSent,
  };
}
