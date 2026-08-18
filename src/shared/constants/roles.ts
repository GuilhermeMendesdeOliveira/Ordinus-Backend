export const ROLES = {
  ADMIN: 'admin',
  ADVOGADO: 'advogado',
  ESTAGIARIO: 'estagiario',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_HIERARCHY: Record<Role, number> = {
  [ROLES.ADMIN]: 3,
  [ROLES.ADVOGADO]: 2,
  [ROLES.ESTAGIARIO]: 1,
};

export function hasMinimumRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}
