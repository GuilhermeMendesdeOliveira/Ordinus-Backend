import { Op } from 'sequelize';
import {
  Client,
  Process,
  Contract,
  ContractBlock,
  ContractField,
  Notification,
  ProcessMovement,
  Deadline,
} from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type {
  ListPortalProcessesInput,
  ListPortalContractsInput,
  ListPortalNotificationsInput,
} from './portal.validation.js';

export const portalService = {
  // Dashboard
  async getDashboard(clientId: string) {
    const client = await Client.findByPk(clientId, {
      attributes: ['id', 'name', 'cpf_cnpj', 'email'],
    });

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    const [activeProcesses, pendingContracts, unreadNotifications] = await Promise.all([
      Process.count({
        where: {
          client_id: clientId,
          status: { [Op.in]: ['em_andamento', 'aguardando', 'prazo_critico'] },
        },
      }),
      Contract.count({
        where: {
          client_id: clientId,
          status: { [Op.in]: ['draft', 'final'] },
        },
      }),
      Notification.count({
        where: {
          recipient_type: 'client',
          recipient_id: clientId,
          read: false,
        },
      }),
    ]);

    return {
      client,
      summary: {
        active_processes: activeProcesses,
        pending_contracts: pendingContracts,
        unread_notifications: unreadNotifications,
      },
    };
  },

  // Processes
  async listProcesses(clientId: string, filters: ListPortalProcessesInput) {
    const { page, limit, search, area, status, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { client_id: clientId };

    if (area) where.area = area;
    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { process_number: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await Process.findAndCountAll({
      where,
      attributes: ['id', 'process_number', 'area', 'status', 'comarca', 'vara', 'description', 'created_at'],
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    const meta = getPaginationMeta(count, page, normalizedLimit);

    return { data: rows, meta };
  },

  async getProcessById(clientId: string, processId: string) {
    const process = await Process.findOne({
      where: { id: processId, client_id: clientId },
      attributes: [
        'id', 'process_number', 'area', 'status', 'comarca', 'vara',
        'classe_judicial', 'valor_causa', 'description', 'notes', 'created_at',
      ],
      include: [
        {
          model: ProcessMovement,
          as: 'movements',
          attributes: ['id', 'date', 'title', 'description', 'source'],
          order: [['date', 'DESC']],
          limit: 20,
        },
        {
          model: Deadline,
          as: 'deadlines',
          attributes: ['id', 'title', 'type', 'due_date', 'status'],
          where: { status: 'pendente' },
          required: false,
          order: [['due_date', 'ASC']],
        },
      ],
    });

    if (!process) {
      throw AppError.notFound('Processo');
    }

    return process;
  },

  async getProcessMovements(clientId: string, processId: string) {
    // Verify the process belongs to this client
    const process = await Process.findOne({
      where: { id: processId, client_id: clientId },
    });

    if (!process) {
      throw AppError.notFound('Processo');
    }

    const movements = await ProcessMovement.findAll({
      where: { process_id: processId },
      attributes: ['id', 'date', 'title', 'description', 'source', 'created_at'],
      order: [['date', 'DESC']],
    });

    return movements;
  },

  // Contracts
  async listContracts(clientId: string, filters: ListPortalContractsInput) {
    const { page, limit, status, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { 
      client_id: clientId,
      // Only show contracts that have been sent to client or signed
      status: status || { [Op.in]: ['sent', 'signed'] },
    };

    const { rows, count } = await Contract.findAndCountAll({
      where,
      attributes: ['id', 'status', 'signed_at', 'created_at', 'updated_at'],
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    const meta = getPaginationMeta(count, page, normalizedLimit);

    return { data: rows, meta };
  },

  async getContractById(clientId: string, contractId: string) {
    const contract = await Contract.findOne({
      where: { id: contractId, client_id: clientId },
      attributes: ['id', 'client_id', 'status', 'signed_at', 'pdf_key', 'created_at', 'updated_at'],
      include: [
        {
          model: ContractBlock,
          as: 'blocks',
          attributes: ['id', 'type', 'order', 'enabled', 'is_multiple'],
          where: { enabled: true },
          required: false,
          include: [
            {
              model: ContractField,
              as: 'fields',
              attributes: ['id', 'key', 'label', 'type', 'value', 'required', 'placeholder', 'options'],
              order: [['order', 'ASC']],
            },
          ],
          order: [['order', 'ASC']],
        },
      ],
    });

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    return contract;
  },

  async signContract(clientId: string, contractId: string) {
    const contract = await Contract.findOne({
      where: { id: contractId, client_id: clientId },
    });

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    if (contract.status !== 'final') {
      throw AppError.badRequest('Apenas contratos com status "final" podem ser assinados');
    }

    await contract.update({
      status: 'signed',
      signed_at: new Date(),
      signed_by_client_id: clientId,
    });

    return contract.reload();
  },

  // Notifications
  async listNotifications(clientId: string, filters: ListPortalNotificationsInput) {
    const { page, limit, type, read, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {
      recipient_type: 'client',
      recipient_id: clientId,
    };

    if (type) where.type = type;
    if (read !== undefined) where.read = read;

    const { rows, count } = await Notification.findAndCountAll({
      where,
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    const meta = getPaginationMeta(count, page, normalizedLimit);

    return { data: rows, meta };
  },

  async markNotificationAsRead(clientId: string, notificationId: string) {
    const notification = await Notification.findOne({
      where: {
        id: notificationId,
        recipient_type: 'client',
        recipient_id: clientId,
      },
    });

    if (!notification) {
      throw AppError.notFound('Notificação');
    }

    await notification.update({ read: true });

    return notification;
  },

  async markAllNotificationsAsRead(clientId: string) {
    const [count] = await Notification.update(
      { read: true },
      {
        where: {
          recipient_type: 'client',
          recipient_id: clientId,
          read: false,
        },
      }
    );

    return { count };
  },

  async getUnreadNotificationCount(clientId: string) {
    const count = await Notification.count({
      where: {
        recipient_type: 'client',
        recipient_id: clientId,
        read: false,
      },
    });

    return { count };
  },
};
