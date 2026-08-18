import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ContractAttributes {
  id: string;
  client_id: string;
  template_id?: string;
  status: 'draft' | 'sent' | 'final' | 'signed' | 'cancelled';
  pdf_key?: string;
  signed_at?: Date;
  signed_by_client_id?: string;
  created_by: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ContractCreationAttributes extends Optional<ContractAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class Contract extends Model<ContractAttributes, ContractCreationAttributes> implements ContractAttributes {
  declare id: string;
  declare client_id: string;
  declare template_id?: string;
  declare status: 'draft' | 'sent' | 'final' | 'signed' | 'cancelled';
  declare pdf_key?: string;
  declare signed_at?: Date;
  declare signed_by_client_id?: string;
  declare created_by: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Contract.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    client_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    template_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'contract_templates',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('draft', 'sent', 'final', 'signed', 'cancelled'),
      defaultValue: 'draft',
    },
    pdf_key: {
      type: DataTypes.STRING(512),
      allowNull: true,
    },
    signed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    signed_by_client_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'contracts',
    timestamps: true,
    underscored: true,
  }
);

export default Contract;
