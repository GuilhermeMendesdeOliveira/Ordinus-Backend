import { Op } from 'sequelize';
import { Process, ProcessDocument, ProcessMovement, Client, User } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateProcessInput, UpdateProcessInput, ListProcessesInput, CreateMovementInput } from './processes.validation.js';

export const processesService = {
  async list(filters: ListProcessesInput) {
    const { offset, limit } = getPaginationParams(filters.page, filters.limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (filters.area) {
      where.area = filters.area;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.client_id) {
      where.client_id = filters.client_id;
    }

    if (filters.assigned_user_id) {
      where.assigned_user_id = filters.assigned_user_id;
    }

    if (filters.search) {
      const clientIds = await Client.findAll({
        where: {
          name: { [Op.iLike]: `%${filters.search}%` },
        },
        attributes: ['id'],
      }).then((clients) => clients.map((c) => c.id));

      where[Op.or] = [
        { process_number: { [Op.iLike]: `%${filters.search}%` } },
        ...(clientIds.length > 0 ? [{ client_id: { [Op.in]: clientIds } }] : []),
      ];
    }

    const { rows, count } = await Process.findAndCountAll({
      where,
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name'] },
        { model: User, as: 'assigned_user', attributes: ['id', 'name'] },
      ],
      order: [[filters.sort, filters.order]],
      offset,
      limit,
    });

    const meta = getPaginationMeta(count, filters.page, limit);

    return { data: rows, meta };
  },

  async getById(id: string) {
    const process = await Process.findByPk(id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'cpf_cnpj', 'email'] },
        { model: User, as: 'assigned_user', attributes: ['id', 'name', 'email'] },
        { model: ProcessDocument, as: 'documents' },
        { model: ProcessMovement, as: 'movements', order: [['date', 'DESC']] },
      ],
    });

    if (!process) {
      throw AppError.notFound('Processo');
    }

    return process;
  },

  async create(data: CreateProcessInput) {
    const client = await Client.findByPk(data.client_id);
    if (!client) {
      throw AppError.notFound('Cliente');
    }

    if (data.assigned_user_id) {
      const user = await User.findByPk(data.assigned_user_id);
      if (!user) {
        throw AppError.notFound('Usuário');
      }
    }

    const existing = await Process.findOne({ where: { process_number: data.process_number } });
    if (existing) {
      throw AppError.conflict('Já existe um processo com este número');
    }

    const process = await Process.create(data as any);
    return process;
  },

  async update(id: string, data: UpdateProcessInput) {
    const process = await Process.findByPk(id);
    if (!process) {
      throw AppError.notFound('Processo');
    }

    if (data.client_id) {
      const client = await Client.findByPk(data.client_id);
      if (!client) {
        throw AppError.notFound('Cliente');
      }
    }

    if (data.assigned_user_id) {
      const user = await User.findByPk(data.assigned_user_id);
      if (!user) {
        throw AppError.notFound('Usuário');
      }
    }

    if (data.process_number && data.process_number !== process.process_number) {
      const existing = await Process.findOne({ where: { process_number: data.process_number } });
      if (existing) {
        throw AppError.conflict('Já existe um processo com este número');
      }
    }

    await process.update(data as any);
    return process;
  },

  async delete(id: string) {
    const process = await Process.findByPk(id);
    if (!process) {
      throw AppError.notFound('Processo');
    }

    await process.update({ status: 'arquivado' });
    return process;
  },

  async getDocuments(processId: string) {
    const process = await Process.findByPk(processId);
    if (!process) {
      throw AppError.notFound('Processo');
    }

    const documents = await ProcessDocument.findAll({
      where: { process_id: processId },
      order: [['created_at', 'DESC']],
    });

    return documents;
  },

  async getMovements(processId: string) {
    const process = await Process.findByPk(processId);
    if (!process) {
      throw AppError.notFound('Processo');
    }

    const movements = await ProcessMovement.findAll({
      where: { process_id: processId },
      order: [['date', 'DESC']],
    });

    return movements;
  },

  async addMovement(processId: string, data: CreateMovementInput) {
    const process = await Process.findByPk(processId);
    if (!process) {
      throw AppError.notFound('Processo');
    }

    const movement = await ProcessMovement.create({
      process_id: processId,
      date: new Date(data.date),
      title: data.title,
      description: data.description,
      source: 'manual',
    } as any);

    return movement;
  },
};
