import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { Role, ROLES, ROLE_HIERARCHY } from '../constants/roles.js';

export function roleMiddleware(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Autenticação necessária');
      }

      const userRole = req.user.role as Role;

      if (!userRole) {
        throw AppError.forbidden('Role não definido');
      }

      if (!allowedRoles.includes(userRole)) {
        throw AppError.forbidden('Sem permissão para esta ação');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function minRoleMiddleware(minimumRole: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Autenticação necessária');
      }

      const userRole = req.user.role as Role;

      if (!userRole) {
        throw AppError.forbidden('Role não definido');
      }

      if (ROLE_HIERARCHY[userRole] < ROLE_HIERARCHY[minimumRole]) {
        throw AppError.forbidden('Permissão insuficiente');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function ownerOrRoleMiddleware(getOwnerId: (req: Request) => string | undefined, ...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Autenticação necessária');
      }

      const userRole = req.user.role as Role;
      const userId = req.user.sub;

      // Check if user has an allowed role
      if (allowedRoles.includes(userRole)) {
        return next();
      }

      // Check if user is the owner
      const ownerId = getOwnerId(req);
      if (ownerId && userId === ownerId) {
        return next();
      }

      throw AppError.forbidden('Sem permissão para esta ação');
    } catch (error) {
      next(error);
    }
  };
}
