import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ContractTemplateAttributes {
  id: string;
  name: string;
  description?: string;
  blocks_schema: object;
  is_default: boolean;
  created_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ContractTemplateCreationAttributes extends Optional<ContractTemplateAttributes, 'id' | 'is_default' | 'created_at' | 'updated_at'> {}

class ContractTemplate extends Model<ContractTemplateAttributes, ContractTemplateCreationAttributes> implements ContractTemplateAttributes {
  declare id: string;
  declare name: string;
  declare description?: string;
  declare blocks_schema: object;
  declare is_default: boolean;
  declare created_by?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

ContractTemplate.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    blocks_schema: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    is_default: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'contract_templates',
    timestamps: true,
    underscored: true,
  }
);

export default ContractTemplate;
