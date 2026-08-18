export const CLIENT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
} as const;

export type ClientStatus = (typeof CLIENT_STATUS)[keyof typeof CLIENT_STATUS];

export const PROCESS_STATUS = {
  EM_ANDAMENTO: 'em_andamento',
  AGUARDANDO: 'aguardando',
  PRAZO_CRITICO: 'prazo_critico',
  ARQUIVADO: 'arquivado',
  GANHO: 'ganho',
  PERDIDO: 'perdido',
} as const;

export type ProcessStatus = (typeof PROCESS_STATUS)[keyof typeof PROCESS_STATUS];

export const PROCESS_AREA = {
  CIVEL: 'civel',
  TRABALHISTA: 'trabalhista',
  PREVIDENCIARIA: 'previdenciaria',
} as const;

export type ProcessArea = (typeof PROCESS_AREA)[keyof typeof PROCESS_AREA];

export const CONTRACT_STATUS = {
  DRAFT: 'draft',
  FINAL: 'final',
  SIGNED: 'signed',
  CANCELLED: 'cancelled',
} as const;

export type ContractStatus = (typeof CONTRACT_STATUS)[keyof typeof CONTRACT_STATUS];

export const DEADLINE_STATUS = {
  PENDENTE: 'pendente',
  CONCLUIDO: 'concluido',
  ATRASADO: 'atrasado',
} as const;

export type DeadlineStatus = (typeof DEADLINE_STATUS)[keyof typeof DEADLINE_STATUS];

export const DEADLINE_TYPE = {
  CONTESTACAO: 'contestacao',
  AUDIENCIA: 'audiencia',
  JULGAMENTO: 'julgamento',
  RECURSO: 'recurso',
  PERICIA: 'pericia',
  OUTRO: 'outro',
} as const;

export type DeadlineType = (typeof DEADLINE_TYPE)[keyof typeof DEADLINE_TYPE];

export const NOTIFICATION_TYPE = {
  CONTRACT: 'contract',
  PROCESS: 'process',
  DEADLINE: 'deadline',
  INFO: 'info',
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];

export const DOCUMENT_CATEGORY = {
  CNH: 'cnh',
  COMPROVANTE_RESIDENCIA: 'comprovante_residencia',
  CERTIDAO_NASCIMENTO: 'certidao_nascimento',
  CARTEIRA_TRABALHO: 'carteira_trabalho',
  CPF: 'cpf',
  RG: 'rg',
  CONTRATO: 'contrato',
  COMPROVANTE_RENDA: 'comprovante_renda',
  PROCURACAO: 'procuracao',
  OUTRO: 'outro',
} as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORY)[keyof typeof DOCUMENT_CATEGORY];
