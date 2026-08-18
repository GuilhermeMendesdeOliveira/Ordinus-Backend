import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import { User } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import { getPaginationParams, getPaginationMeta } from '../../shared/utils/pagination.js';
import type { CreateUserInput, UpdateUserInput, ListUsersInput } from './users.validation.js';
import type { PaginationMeta } from '../../shared/utils/pagination.js';

export const usersService = {
  async list(filters: ListUsersInput) {
    const { page, limit, search, role, sort, order } = filters;
    const { offset, limit: normalizedLimit } = getPaginationParams(page, limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { is_active: true };

    if (role) {
      where.role = role;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: ['id', 'name', 'email', 'role', 'avatar_url', 'is_active', 'last_login_at', 'created_at', 'updated_at'],
      order: [[sort, order]],
      limit: normalizedLimit,
      offset,
    });

    const meta: PaginationMeta = getPaginationMeta(count, page, normalizedLimit);

    return { users: rows, meta };
  },

  async getById(id: string) {
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'avatar_url', 'is_active', 'last_login_at', 'created_at', 'updated_at'],
    });

    if (!user) {
      throw AppError.notFound('Usuário');
    }

    return user;
  },

  async create(data: CreateUserInput) {
    // Check if email already exists
    const existingUser = await User.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw AppError.conflict('Email já está em uso');
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await User.create({
      id: uuidv4(),
      name: data.name,
      email: data.email,
      password_hash: passwordHash,
      role: data.role,
      avatar_url: data.avatar_url,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      is_active: user.is_active,
      created_at: user.created_at,
    };
  },

  async update(id: string, data: UpdateUserInput) {
    const user = await User.findByPk(id);

    if (!user) {
      throw AppError.notFound('Usuário');
    }

    // Check email uniqueness if email is being updated
    if (data.email && data.email !== user.email) {
      const existingUser = await User.findOne({
        where: { email: data.email },
      });

      if (existingUser) {
        throw AppError.conflict('Email já está em uso');
      }
    }

    await user.update(data);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      is_active: user.is_active,
      updated_at: user.updated_at,
    };
  },

  async delete(id: string) {
    const user = await User.findByPk(id);

    if (!user) {
      throw AppError.notFound('Usuário');
    }

    await user.update({ is_active: false });
  },
};
