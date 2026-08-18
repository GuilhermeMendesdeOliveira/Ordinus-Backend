import { Op } from 'sequelize';
import { ContractTemplate, User } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateTemplateInput, UpdateTemplateInput, ListTemplatesInput } from './templates.validation.js';
import type { PaginationMeta } from '../../shared/utils/pagination.js';

export const templatesService = {
  async list(filters: ListTemplatesInput) {
    const { page, limit, search, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await ContractTemplate.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name'],
        },
      ],
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
      distinct: true,
    });

    const meta: PaginationMeta = getPaginationMeta(count, page, normalizedLimit);

    return { templates: rows, meta };
  },

  async getById(id: string) {
    const template = await ContractTemplate.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name'],
        },
      ],
    });

    if (!template) {
      throw AppError.notFound('Template');
    }

    return template;
  },

  async create(data: CreateTemplateInput, userId: string) {
    const template = await ContractTemplate.create({
      name: data.name,
      description: data.description,
      blocks_schema: data.blocks_schema || {},
      is_default: data.is_default ?? false,
      created_by: userId,
    } as any);

    return template;
  },

  async update(id: string, data: UpdateTemplateInput) {
    const template = await ContractTemplate.findByPk(id);

    if (!template) {
      throw AppError.notFound('Template');
    }

    await template.update(data);

    return template.reload();
  },

  async delete(id: string) {
    const template = await ContractTemplate.findByPk(id);

    if (!template) {
      throw AppError.notFound('Template');
    }

    await template.destroy();
  },
};
