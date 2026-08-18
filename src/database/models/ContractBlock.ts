import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ContractBlockAttributes {
  id: string;
  contract_id: string;
  type: string;
  order: number;
  enabled: boolean;
  is_multiple: boolean;
  parent_block_id?: string;
  custom_config_id?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ContractBlockCreationAttributes extends Optional<ContractBlockAttributes, 'id' | 'enabled' | 'is_multiple' | 'created_at' | 'updated_at'> {}

class ContractBlock extends Model<ContractBlockAttributes, ContractBlockCreationAttributes> implements ContractBlockAttributes {
  declare id: string;
  declare contract_id: string;
  declare type: string;
  declare order: number;
  declare enabled: boolean;
  declare is_multiple: boolean;
  declare parent_block_id?: string;
  declare custom_config_id?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

ContractBlock.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'contracts',
        key: 'id',
      },
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_multiple: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    parent_block_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'contract_blocks',
        key: 'id',
      },
    },
    custom_config_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'custom_block_configs',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'contract_blocks',
    timestamps: true,
    underscored: true,
  }
);

export default ContractBlock;
