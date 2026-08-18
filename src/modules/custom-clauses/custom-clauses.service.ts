import { Op } from 'sequelize';
import { CustomClause, User } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateCustomClauseInput, UpdateCustomClauseInput, ListCustomClausesInput } from './custom-clauses.validation.js';

export const customClausesService = {
  async list(filters: ListCustomClausesInput) {
    const { page, limit, search, category } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const { rows, count } = await CustomClause.findAndCountAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
      ],
      order: [['created_at', 'DESC']],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    const meta = getPaginationMeta(count, page, normalizedLimit);

    return { data: rows, meta };
  },

  async getById(id: string) {
    const clause = await CustomClause.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
      ],
    });

    if (!clause) {
      throw AppError.notFound('Cláusula customizada');
    }

    return clause;
  },

  async create(data: CreateCustomClauseInput, userId: string) {
    const clause = await CustomClause.create({
      ...data,
      created_by: userId,
    } as any);

    return clause;
  },

  async update(id: string, data: UpdateCustomClauseInput) {
    const clause = await CustomClause.findByPk(id);

    if (!clause) {
      throw AppError.notFound('Cláusula customizada');
    }

    await clause.update(data as any);

    return clause.reload();
  },

  async delete(id: string) {
    const clause = await CustomClause.findByPk(id);

    if (!clause) {
      throw AppError.notFound('Cláusula customizada');
    }

    await clause.destroy();
  },
};
