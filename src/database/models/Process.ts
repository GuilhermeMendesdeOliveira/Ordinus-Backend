import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ProcessAttributes {
  id: string;
  process_number: string;
  client_id: string;
  area: 'civel' | 'trabalhista' | 'previdenciaria';
  status: 'em_andamento' | 'aguardando' | 'prazo_critico' | 'arquivado' | 'ganho' | 'perdido';
  comarca?: string;
  vara?: string;
  classe_judicial?: string;
  valor_causa?: number;
  description?: string;
  notes?: string;
  datajud_last_sync?: Date;
  assigned_user_id?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ProcessCreationAttributes extends Optional<ProcessAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class Process extends Model<ProcessAttributes, ProcessCreationAttributes> implements ProcessAttributes {
  declare id: string;
  declare process_number: string;
  declare client_id: string;
  declare area: 'civel' | 'trabalhista' | 'previdenciaria';
  declare status: 'em_andamento' | 'aguardando' | 'prazo_critico' | 'arquivado' | 'ganho' | 'perdido';
  declare comarca?: string;
  declare vara?: string;
  declare classe_judicial?: string;
  declare valor_causa?: number;
  declare description?: string;
  declare notes?: string;
  declare datajud_last_sync?: Date;
  declare assigned_user_id?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Process.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    process_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    client_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    area: {
      type: DataTypes.ENUM('civel', 'trabalhista', 'previdenciaria'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('em_andamento', 'aguardando', 'prazo_critico', 'arquivado', 'ganho', 'perdido'),
      defaultValue: 'em_andamento',
    },
    comarca: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    vara: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    classe_judicial: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    valor_causa: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    datajud_last_sync: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    assigned_user_id: {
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
    tableName: 'processes',
    timestamps: true,
    underscored: true,
  }
);

export default Process;
