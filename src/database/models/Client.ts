import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ClientAttributes {
  id: string;
  name: string;
  cpf_cnpj: string;
  rg?: string;
  email?: string;
  phone?: string;
  address_street?: string;
  address_number?: string;
  address_neighborhood?: string;
  address_city?: string;
  address_uf?: string;
  address_zip?: string;
  portal_password_hash?: string;
  portal_access: boolean;
  status: 'active' | 'inactive' | 'pending';
  assigned_user_id?: string;
  notes?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ClientCreationAttributes extends Optional<ClientAttributes, 'id' | 'portal_access' | 'status' | 'created_at' | 'updated_at'> {}

class Client extends Model<ClientAttributes, ClientCreationAttributes> implements ClientAttributes {
  declare id: string;
  declare name: string;
  declare cpf_cnpj: string;
  declare rg?: string;
  declare email?: string;
  declare phone?: string;
  declare address_street?: string;
  declare address_number?: string;
  declare address_neighborhood?: string;
  declare address_city?: string;
  declare address_uf?: string;
  declare address_zip?: string;
  declare portal_password_hash?: string;
  declare portal_access: boolean;
  declare status: 'active' | 'inactive' | 'pending';
  declare assigned_user_id?: string;
  declare notes?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Client.init(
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
    cpf_cnpj: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    rg: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    address_street: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    address_number: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    address_neighborhood: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    address_city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    address_uf: {
      type: DataTypes.CHAR(2),
      allowNull: true,
    },
    address_zip: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    portal_password_hash: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    portal_access: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'pending'),
      defaultValue: 'active',
    },
    assigned_user_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'clients',
    timestamps: true,
    underscored: true,
  }
);

export default Client;
