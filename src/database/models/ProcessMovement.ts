import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ProcessMovementAttributes {
  id: string;
  process_id: string;
  date: Date;
  title: string;
  description?: string;
  source: 'datajud' | 'manual';
  datajud_id?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ProcessMovementCreationAttributes extends Optional<ProcessMovementAttributes, 'id' | 'source' | 'created_at' | 'updated_at'> {}

class ProcessMovement extends Model<ProcessMovementAttributes, ProcessMovementCreationAttributes> implements ProcessMovementAttributes {
  declare id: string;
  declare process_id: string;
  declare date: Date;
  declare title: string;
  declare description?: string;
  declare source: 'datajud' | 'manual';
  declare datajud_id?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

ProcessMovement.init(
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
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    source: {
      type: DataTypes.ENUM('datajud', 'manual'),
      defaultValue: 'manual',
    },
    datajud_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'process_movements',
    timestamps: true,
    underscored: true,
  }
);

export default ProcessMovement;
