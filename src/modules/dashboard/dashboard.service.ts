import { Op, fn, col } from 'sequelize';
import { Client, Process, Deadline, Contract, User } from '../../database/models/index.js';

export const dashboardService = {
  async getKpis() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalClients,
      activeCases,
      scheduledHearings,
      newDemands,
      pendingContracts,
      overdueDeadlines,
    ] = await Promise.all([
      Client.count({ where: { status: 'active' } }),
      Process.count({
        where: { status: { [Op.in]: ['em_andamento', 'aguardando', 'prazo_critico'] } },
      }),
      Deadline.count({
        where: { type: 'audiencia', status: 'pendente' },
      }),
      Process.count({
        where: { created_at: { [Op.gte]: thirtyDaysAgo } },
      }),
      Contract.count({
        where: { status: { [Op.in]: ['draft', 'final'] } },
      }),
      Deadline.count({
        where: {
          status: 'pendente',
          due_date: { [Op.lt]: today },
        },
      }),
    ]);

    return {
      total_clients: totalClients,
      active_cases: activeCases,
      scheduled_hearings: scheduledHearings,
      new_demands: newDemands,
      pending_contracts: pendingContracts,
      overdue_deadlines: overdueDeadlines,
    };
  },

  async getRecentClients() {
    const clients = await Client.findAll({
      include: [
        {
          model: User,
          as: 'assigned_user',
          attributes: ['id', 'name'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    return clients;
  },

  async getProcessDistribution() {
    const distribution = await Process.findAll({
      attributes: ['area', [fn('COUNT', col('id')), 'count']],
      group: ['area'],
      raw: true,
    });

    return distribution;
  },

  async getUpcomingActivities() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlines = await Deadline.findAll({
      where: {
        status: 'pendente',
        due_date: { [Op.gte]: today },
      },
      include: [
        {
          model: Process,
          as: 'process',
          attributes: ['id', 'process_number', 'area', 'client_id'],
        },
      ],
      order: [['due_date', 'ASC']],
      limit: 5,
    });

    return deadlines;
  },
};
