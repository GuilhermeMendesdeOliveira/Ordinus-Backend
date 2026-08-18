import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ContractFieldAttributes {
  id: string;
  block_id: string;
  key: string;
  label: string;
  type: 'text' | 'number' | 'currency' | 'percentage' | 'date' | 'select' | 'textarea';
  value?: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
  auto_fill?: string;
  order: number;
  created_at?: Date;
  updated_at?: Date;
}

interface ContractFieldCreationAttributes extends Optional<ContractFieldAttributes, 'id' | 'required' | 'order' | 'created_at' | 'updated_at'> {}

class ContractField extends Model<ContractFieldAttributes, ContractFieldCreationAttributes> implements ContractFieldAttributes {
  declare id: string;
  declare block_id: string;
  declare key: string;
  declare label: string;
  declare type: 'text' | 'number' | 'currency' | 'percentage' | 'date' | 'select' | 'textarea';
  declare value?: string;
  declare required: boolean;
  declare placeholder?: string;
  declare options?: string[];
  declare auto_fill?: string;
  declare order: number;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

ContractField.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    block_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'contract_blocks',
        key: 'id',
      },
    },
    key: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    label: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('text', 'number', 'currency', 'percentage', 'date', 'select', 'textarea'),
      allowNull: false,
    },
    value: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    placeholder: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    options: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    auto_fill: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    tableName: 'contract_fields',
    timestamps: true,
    underscored: true,
  }
);

export default ContractField;
