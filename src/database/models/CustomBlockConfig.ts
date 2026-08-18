import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface CustomBlockConfigAttributes {
  id: string;
  name: string;
  description?: string;
  icon: string;
  fields_schema: object;
  is_multiple: boolean;
  created_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface CustomBlockConfigCreationAttributes extends Optional<CustomBlockConfigAttributes, 'id' | 'is_multiple' | 'created_at' | 'updated_at'> {}

class CustomBlockConfig extends Model<CustomBlockConfigAttributes, CustomBlockConfigCreationAttributes> implements CustomBlockConfigAttributes {
  declare id: string;
  declare name: string;
  declare description?: string;
  declare icon: string;
  declare fields_schema: object;
  declare is_multiple: boolean;
  declare created_by?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

CustomBlockConfig.init(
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
    icon: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    fields_schema: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    is_multiple: {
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
    tableName: 'custom_block_configs',
    timestamps: true,
    underscored: true,
  }
);

export default CustomBlockConfig;
