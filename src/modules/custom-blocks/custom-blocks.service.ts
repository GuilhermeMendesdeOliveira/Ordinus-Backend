import { Op } from 'sequelize';
import { CustomBlockConfig, User } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateCustomBlockInput, UpdateCustomBlockInput, ListCustomBlocksInput } from './custom-blocks.validation.js';

export const customBlocksService = {
  async list(filters: ListCustomBlocksInput) {
    const { page, limit, search } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await CustomBlockConfig.findAndCountAll({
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
    const block = await CustomBlockConfig.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
      ],
    });

    if (!block) {
      throw AppError.notFound('Bloco customizado');
    }

    return block;
  },

  async create(data: CreateCustomBlockInput, userId: string) {
    const block = await CustomBlockConfig.create({
      ...data,
      created_by: userId,
    } as any);

    return block;
  },

  async update(id: string, data: UpdateCustomBlockInput) {
    const block = await CustomBlockConfig.findByPk(id);

    if (!block) {
      throw AppError.notFound('Bloco customizado');
    }

    await block.update(data as any);

    return block.reload();
  },

  async delete(id: string) {
    const block = await CustomBlockConfig.findByPk(id);

    if (!block) {
      throw AppError.notFound('Bloco customizado');
    }

    await block.destroy();
  },
};
