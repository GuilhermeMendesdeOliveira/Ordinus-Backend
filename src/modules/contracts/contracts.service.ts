import { Op } from 'sequelize';
import sequelize from '../../config/database.js';
import { Contract, ContractBlock, ContractField, Client, User, ContractTemplate } from '../../database/models/index.js';
import { AppError } from '../../shared/utils/errors.js';
import type { CreateContractInput, UpdateContractInput, ListContractsInput } from './contracts.validation.js';

export const contractsService = {
  async list(filters: ListContractsInput) {
    const { page, limit, search, status, client_id, sort, order } = filters;
    const offset = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (client_id) {
      where.client_id = client_id;
    }

    if (search) {
      where[Op.or] = [
        { '$client.name$': { [Op.iLike]: `%${search}%` } },
        { '$creator.name$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await Contract.findAndCountAll({
      where,
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'cpf_cnpj'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
      ],
      order: [[sort, order]],
      limit,
      offset,
      distinct: true,
    });

    return {
      data: rows,
      meta: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },

  async getById(id: string) {
    const contract = await Contract.findByPk(id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'cpf_cnpj', 'email', 'phone'] },
        { model: Client, as: 'signed_by_client', attributes: ['id', 'name', 'cpf_cnpj'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: ContractTemplate, as: 'template', attributes: ['id', 'name', 'description'] },
        {
          model: ContractBlock,
          as: 'blocks',
          order: [['order', 'ASC']],
          include: [
            {
              model: ContractField,
              as: 'fields',
              order: [['order', 'ASC']],
            },
          ],
        },
      ],
    });

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    // Sort blocks and fields in memory to guarantee order
    const contractJson = contract.toJSON() as unknown as Record<string, unknown>;
    const blocks = contractJson.blocks as Array<Record<string, unknown>> | undefined;
    if (blocks) {
      blocks.sort((a, b) => ((a.order as number) ?? 0) - ((b.order as number) ?? 0));
      for (const block of blocks) {
        const fields = block.fields as Array<Record<string, unknown>> | undefined;
        if (fields) {
          fields.sort((a, b) => ((a.order as number) ?? 0) - ((b.order as number) ?? 0));
        }
      }
    }

    return contractJson;
  },

  async create(data: CreateContractInput, userId: string) {
    const transaction = await sequelize.transaction();

    try {
      const contract = await Contract.create(
        {
          client_id: data.client_id,
          template_id: data.template_id,
          created_by: userId,
          status: 'draft',
        },
        { transaction }
      );

      if (data.blocks && data.blocks.length > 0) {
        for (const blockData of data.blocks) {
          const block = await ContractBlock.create(
            {
              contract_id: contract.id,
              type: blockData.type,
              order: blockData.order,
              enabled: blockData.enabled,
              is_multiple: blockData.is_multiple,
            },
            { transaction }
          );

          if (blockData.fields && blockData.fields.length > 0) {
            const fieldsToCreate = blockData.fields.map((field, index) => ({
              block_id: block.id,
              key: field.key,
              label: field.label,
              type: field.type,
              value: field.value,
              required: field.required,
              placeholder: field.placeholder,
              options: field.options,
              auto_fill: field.auto_fill,
              order: index,
            }));

            await ContractField.bulkCreate(fieldsToCreate, { transaction });
          }
        }
      }

      await transaction.commit();

      return this.getById(contract.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async update(id: string, data: UpdateContractInput) {
    const contract = await Contract.findByPk(id);

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    const transaction = await sequelize.transaction();

    try {
      // Update contract base fields
      if (data.client_id !== undefined || data.template_id !== undefined) {
        const updates: Record<string, unknown> = {};
        if (data.client_id !== undefined) updates.client_id = data.client_id;
        if (data.template_id !== undefined) updates.template_id = data.template_id;
        await contract.update(updates, { transaction });
      }

      // Replace blocks if provided
      if (data.blocks) {
        // Delete existing fields via block IDs, then blocks
        const existingBlocks = await ContractBlock.findAll({
          where: { contract_id: id },
          attributes: ['id'],
          transaction,
        });
        const blockIds = existingBlocks.map((b) => b.id);

        if (blockIds.length > 0) {
          await ContractField.destroy({
            where: { block_id: { [Op.in]: blockIds } },
            transaction,
          });
        }
        await ContractBlock.destroy({ where: { contract_id: id }, transaction });

        // Create new blocks
        for (const blockData of data.blocks) {
          const block = await ContractBlock.create(
            {
              contract_id: id,
              type: blockData.type,
              order: blockData.order,
              enabled: blockData.enabled,
              is_multiple: blockData.is_multiple,
            },
            { transaction }
          );

          if (blockData.fields && blockData.fields.length > 0) {
            const fieldsToCreate = blockData.fields.map((field, index) => ({
              block_id: block.id,
              key: field.key,
              label: field.label,
              type: field.type,
              value: field.value,
              required: field.required,
              placeholder: field.placeholder,
              options: field.options,
              auto_fill: field.auto_fill,
              order: index,
            }));

            await ContractField.bulkCreate(fieldsToCreate, { transaction });
          }
        }
      }

      await transaction.commit();

      return this.getById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async delete(id: string) {
    const contract = await Contract.findByPk(id);

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    await contract.update({ status: 'cancelled' });

    return { message: 'Contrato cancelado com sucesso' };
  },

  async updateStatus(id: string, status: 'draft' | 'sent' | 'final' | 'signed' | 'cancelled') {
    const contract = await Contract.findByPk(id);

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    // Validate status transitions
    if (contract.status === 'signed') {
      throw AppError.badRequest('Contrato já foi assinado e não pode ser alterado');
    }

    if (contract.status === 'cancelled') {
      throw AppError.badRequest('Contrato foi cancelado e não pode ser alterado');
    }

    await contract.update({ status });

    return this.getById(id);
  },

  async sendToClient(id: string, userId: string) {
    const contract = await Contract.findByPk(id);

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    if (contract.status !== 'draft') {
      throw AppError.badRequest('Apenas contratos em rascunho podem ser enviados ao cliente');
    }

    await contract.update({ status: 'sent' });

    return this.getById(id);
  },

  async sign(id: string, clientId: string) {
    const contract = await Contract.findByPk(id);

    if (!contract) {
      throw AppError.notFound('Contrato');
    }

    if (contract.status !== 'sent' && contract.status !== 'final') {
      throw AppError.badRequest('Apenas contratos enviados ao cliente podem ser assinados');
    }

    await contract.update({
      status: 'signed',
      signed_at: new Date(),
      signed_by_client_id: clientId,
    });

    return this.getById(id);
  },

  async generatePdf(_id: string): Promise<null> {
    // TODO: Implement PDF generation
    return null;
  },
};
