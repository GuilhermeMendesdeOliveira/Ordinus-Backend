import { Op, type WhereOptions } from 'sequelize';
import { Client, User, Process, Contract } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateClientInput, UpdateClientInput, ListClientsInput } from './clients.validation.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WhereClause = Record<string | symbol, any>;

export const clientsService = {
  async list(filters: ListClientsInput) {
    const { page, limit, search, status, assigned_user_id, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    const where: WhereClause = {};

    if (status) {
      where.status = status;
    }

    if (assigned_user_id) {
      where.assigned_user_id = assigned_user_id;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { cpf_cnpj: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await Client.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'assigned_user',
          attributes: ['id', 'name'],
        },
      ],
      attributes: {
        include: [
          [
            Client.sequelize!.literal(
              '(SELECT COUNT(*) FROM processes WHERE processes.client_id = "Client".id)'
            ),
            'processes_count',
          ],
          [
            Client.sequelize!.literal(
              '(SELECT COUNT(*) FROM contracts WHERE contracts.client_id = "Client".id)'
            ),
            'contracts_count',
          ],
        ],
      },
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    return {
      data: rows,
      meta: getPaginationMeta(count, page, normalizedLimit),
    };
  },

  async getById(id: string) {
    const client = await Client.findByPk(id, {
      include: [
        {
          model: User,
          as: 'assigned_user',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Process,
          as: 'processes',
          attributes: ['id', 'process_number', 'area', 'status', 'created_at'],
        },
        {
          model: Contract,
          as: 'contracts',
          attributes: ['id', 'status', 'created_at'],
        },
      ],
    });

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    return client;
  },

  async create(data: CreateClientInput) {
    // Normalize CPF/CNPJ
    const normalizedCpfCnpj = data.cpf_cnpj.replace(/[^\d]/g, '');

    // Check for duplicate CPF/CNPJ
    const existing = await Client.findOne({
      where: { cpf_cnpj: normalizedCpfCnpj },
    });

    if (existing) {
      throw AppError.conflict('Já existe um cliente com este CPF/CNPJ');
    }

    const client = await Client.create({
      ...data,
      cpf_cnpj: normalizedCpfCnpj,
    });

    return client;
  },

  async update(id: string, data: UpdateClientInput) {
    const client = await Client.findByPk(id);

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    // If updating CPF/CNPJ, normalize and check uniqueness
    if (data.cpf_cnpj) {
      const normalizedCpfCnpj = data.cpf_cnpj.replace(/[^\d]/g, '');
      const existing = await Client.findOne({
        where: { cpf_cnpj: normalizedCpfCnpj, id: { [Op.ne]: id } },
      });

      if (existing) {
        throw AppError.conflict('Já existe um cliente com este CPF/CNPJ');
      }

      data.cpf_cnpj = normalizedCpfCnpj;
    }

    await client.update(data);

    return client.reload();
  },

  async delete(id: string) {
    const client = await Client.findByPk(id);

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    await client.update({ status: 'inactive' });

    return client;
  },

  async getProcesses(clientId: string) {
    const client = await Client.findByPk(clientId);

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    const processes = await Process.findAll({
      where: { client_id: clientId },
      order: [['created_at', 'DESC']],
    });

    return processes;
  },

  async getContracts(clientId: string) {
    const client = await Client.findByPk(clientId);

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    const contracts = await Contract.findAll({
      where: { client_id: clientId },
      order: [['created_at', 'DESC']],
    });

    return contracts;
  },
};
