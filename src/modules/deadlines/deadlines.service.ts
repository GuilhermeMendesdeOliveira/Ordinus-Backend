import { Op } from 'sequelize';
import { Deadline, Process, Client } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateDeadlineInput, UpdateDeadlineInput, ListDeadlinesInput } from './deadlines.validation.js';
import type { PaginationMeta } from '../../shared/utils/pagination.js';

const processInclude = {
  model: Process,
  as: 'process',
  attributes: ['id', 'process_number'],
  include: [
    {
      model: Client,
      as: 'client',
      attributes: ['id', 'name'],
    },
  ],
};

export const deadlinesService = {
  async list(filters: ListDeadlinesInput) {
    const { page, limit, search, type, status, process_id, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    const where: Record<string, unknown> = {};

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (process_id) {
      where.process_id = process_id;
    }

    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }

    const { rows, count } = await Deadline.findAndCountAll({
      where,
      include: [processInclude],
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
    });

    const meta: PaginationMeta = getPaginationMeta(count, page, normalizedLimit);

    return { deadlines: rows, meta };
  },

  async getById(id: string) {
    const deadline = await Deadline.findByPk(id, {
      include: [processInclude],
    });

    if (!deadline) {
      throw AppError.notFound('Prazo');
    }

    return deadline;
  },

  async create(data: CreateDeadlineInput, userId: string) {
    const deadline = await Deadline.create({
      process_id: data.process_id,
      title: data.title,
      description: data.description,
      type: data.type,
      due_date: new Date(data.due_date),
      created_by: userId,
    });

    return deadline.reload({ include: [processInclude] });
  },

  async update(id: string, data: UpdateDeadlineInput) {
    const deadline = await Deadline.findByPk(id);

    if (!deadline) {
      throw AppError.notFound('Prazo');
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.due_date) {
      updateData.due_date = new Date(data.due_date);
    }

    await deadline.update(updateData);

    return deadline.reload({ include: [processInclude] });
  },

  async delete(id: string) {
    const deadline = await Deadline.findByPk(id);

    if (!deadline) {
      throw AppError.notFound('Prazo');
    }

    await deadline.destroy();
  },

  async getUpcoming() {
    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);

    const deadlines = await Deadline.findAll({
      where: {
        status: 'pendente',
        due_date: {
          [Op.between]: [now, sevenDaysFromNow],
        },
      },
      include: [processInclude],
      order: [['due_date', 'ASC']],
    });

    return deadlines;
  },

  async getOverdue() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlines = await Deadline.findAll({
      where: {
        status: 'pendente',
        due_date: {
          [Op.lt]: today,
        },
      },
      include: [processInclude],
      order: [['due_date', 'ASC']],
    });

    return deadlines;
  },
};
