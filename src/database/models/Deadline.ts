import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface DeadlineAttributes {
  id: string;
  process_id: string;
  title: string;
  description?: string;
  type: 'contestacao' | 'audiencia' | 'julgamento' | 'recurso' | 'pericia' | 'outro';
  due_date: Date;
  status: 'pendente' | 'concluido' | 'atrasado';
  notified: boolean;
  created_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface DeadlineCreationAttributes extends Optional<DeadlineAttributes, 'id' | 'status' | 'notified' | 'created_at' | 'updated_at'> {}

class Deadline extends Model<DeadlineAttributes, DeadlineCreationAttributes> implements DeadlineAttributes {
  declare id: string;
  declare process_id: string;
  declare title: string;
  declare description?: string;
  declare type: 'contestacao' | 'audiencia' | 'julgamento' | 'recurso' | 'pericia' | 'outro';
  declare due_date: Date;
  declare status: 'pendente' | 'concluido' | 'atrasado';
  declare notified: boolean;
  declare created_by?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Deadline.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    process_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'processes',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('contestacao', 'audiencia', 'julgamento', 'recurso', 'pericia', 'outro'),
      allowNull: false,
    },
    due_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pendente', 'concluido', 'atrasado'),
      defaultValue: 'pendente',
    },
    notified: {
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
    tableName: 'deadlines',
    timestamps: true,
    underscored: true,
  }
);

export default Deadline;
