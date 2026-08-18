import User from './User.js';
import Client from './Client.js';
import Process from './Process.js';
import ProcessDocument from './ProcessDocument.js';
import ProcessMovement from './ProcessMovement.js';
import Contract from './Contract.js';
import ContractBlock from './ContractBlock.js';
import ContractField from './ContractField.js';
import ContractTemplate from './ContractTemplate.js';
import Deadline from './Deadline.js';
import Notification from './Notification.js';
import CustomBlockConfig from './CustomBlockConfig.js';
import CustomClause from './CustomClause.js';
import RefreshToken from './RefreshToken.js';

// User associations
User.hasMany(Client, { foreignKey: 'assigned_user_id', as: 'clients' });
User.hasMany(Process, { foreignKey: 'assigned_user_id', as: 'processes' });
User.hasMany(Contract, { foreignKey: 'created_by', as: 'created_contracts' });
User.hasMany(Deadline, { foreignKey: 'created_by', as: 'created_deadlines' });
User.hasMany(ProcessDocument, { foreignKey: 'uploaded_by', as: 'uploaded_documents' });
User.hasMany(CustomBlockConfig, { foreignKey: 'created_by', as: 'custom_blocks' });
User.hasMany(CustomClause, { foreignKey: 'created_by', as: 'custom_clauses' });
User.hasMany(ContractTemplate, { foreignKey: 'created_by', as: 'templates' });
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refresh_tokens' });

// Client associations
Client.belongsTo(User, { foreignKey: 'assigned_user_id', as: 'assigned_user' });
Client.hasMany(Process, { foreignKey: 'client_id', as: 'processes' });
Client.hasMany(Contract, { foreignKey: 'client_id', as: 'contracts' });
Client.hasMany(Contract, { foreignKey: 'signed_by_client_id', as: 'signed_contracts' });
Client.hasMany(RefreshToken, { foreignKey: 'client_id', as: 'refresh_tokens' });

// Process associations
Process.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });
Process.belongsTo(User, { foreignKey: 'assigned_user_id', as: 'assigned_user' });
Process.hasMany(ProcessDocument, { foreignKey: 'process_id', as: 'documents' });
Process.hasMany(ProcessMovement, { foreignKey: 'process_id', as: 'movements' });
Process.hasMany(Deadline, { foreignKey: 'process_id', as: 'deadlines' });

// ProcessDocument associations
ProcessDocument.belongsTo(Process, { foreignKey: 'process_id', as: 'process' });
ProcessDocument.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

// ProcessMovement associations
ProcessMovement.belongsTo(Process, { foreignKey: 'process_id', as: 'process' });

// Contract associations
Contract.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });
Contract.belongsTo(Client, { foreignKey: 'signed_by_client_id', as: 'signed_by_client' });
Contract.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
Contract.belongsTo(ContractTemplate, { foreignKey: 'template_id', as: 'template' });
Contract.hasMany(ContractBlock, { foreignKey: 'contract_id', as: 'blocks' });

// ContractBlock associations
ContractBlock.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });
ContractBlock.belongsTo(ContractBlock, { foreignKey: 'parent_block_id', as: 'parent_block' });
ContractBlock.belongsTo(CustomBlockConfig, { foreignKey: 'custom_config_id', as: 'custom_config' });
ContractBlock.hasMany(ContractField, { foreignKey: 'block_id', as: 'fields' });

// ContractField associations
ContractField.belongsTo(ContractBlock, { foreignKey: 'block_id', as: 'block' });

// ContractTemplate associations
ContractTemplate.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Deadline associations
Deadline.belongsTo(Process, { foreignKey: 'process_id', as: 'process' });
Deadline.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// CustomBlockConfig associations
CustomBlockConfig.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// CustomClause associations
CustomClause.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// RefreshToken associations
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
RefreshToken.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

export {
  User,
  Client,
  Process,
  ProcessDocument,
  ProcessMovement,
  Contract,
  ContractBlock,
  ContractField,
  ContractTemplate,
  Deadline,
  Notification,
  CustomBlockConfig,
  CustomClause,
  RefreshToken,
};
