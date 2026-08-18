import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database.js';

interface ProcessDocumentAttributes {
  id: string;
  process_id: string;
  name: string;
  category: 'cnh' | 'comprovante_residencia' | 'certidao_nascimento' | 'carteira_trabalho' | 'cpf' | 'rg' | 'contrato' | 'comprovante_renda' | 'procuracao' | 'outro';
  file_key: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  uploaded_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ProcessDocumentCreationAttributes extends Optional<ProcessDocumentAttributes, 'id' | 'created_at' | 'updated_at'> {}

class ProcessDocument extends Model<ProcessDocumentAttributes, ProcessDocumentCreationAttributes> implements ProcessDocumentAttributes {
  declare id: string;
  declare process_id: string;
  declare name: string;
  declare category: 'cnh' | 'comprovante_residencia' | 'certidao_nascimento' | 'carteira_trabalho' | 'cpf' | 'rg' | 'contrato' | 'comprovante_renda' | 'procuracao' | 'outro';
  declare file_key: string;
  declare file_name: string;
  declare mime_type: string;
  declare file_size: number;
  declare uploaded_by?: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

ProcessDocument.init(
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(
        'cnh',
        'comprovante_residencia',
        'certidao_nascimento',
        'carteira_trabalho',
        'cpf',
        'rg',
        'contrato',
        'comprovante_renda',
        'procuracao',
        'outro'
      ),
      allowNull: false,
    },
    file_key: {
      type: DataTypes.STRING(512),
      allowNull: false,
    },
    file_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    mime_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    file_size: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    uploaded_by: {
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
    tableName: 'process_documents',
    timestamps: true,
    underscored: true,
  }
);

export default ProcessDocument;
