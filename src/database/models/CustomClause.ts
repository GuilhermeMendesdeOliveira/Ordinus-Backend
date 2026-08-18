import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface CustomClauseAttributes {
  id: string;
  title: string;
  category?: string;
  content: string;
  created_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface CustomClauseCreationAttributes extends Optional<CustomClauseAttributes, 'id' | 'created_at' | 'updated_at'> {}

class CustomClause extends Model<CustomClauseAttributes, CustomClauseCreationAttributes> implements CustomClauseAttributes {
  declare id: string;
  declare title: string;
  declare category?: string;
  declare content: string;
  declare created_by?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

CustomClause.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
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
    tableName: 'custom_clauses',
    timestamps: true,
    underscored: true,
  }
);

export default CustomClause;
