import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface NotificationAttributes {
  id: string;
  recipient_type: 'user' | 'client';
  recipient_id: string;
  type: 'contract' | 'process' | 'deadline' | 'info';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'read' | 'created_at' | 'updated_at'> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  declare id: string;
  declare recipient_type: 'user' | 'client';
  declare recipient_id: string;
  declare type: 'contract' | 'process' | 'deadline' | 'info';
  declare title: string;
  declare message: string;
  declare read: boolean;
  declare link?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    recipient_type: {
      type: DataTypes.ENUM('user', 'client'),
      allowNull: false,
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('contract', 'process', 'deadline', 'info'),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    link: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
  }
);

export default Notification;
