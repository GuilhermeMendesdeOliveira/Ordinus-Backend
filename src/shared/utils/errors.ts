export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: Record<string, unknown>[]
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'AppError';
  }

  static badRequest(message: string, details?: Record<string, unknown>[]) {
    return new AppError(400, 'BAD_REQUEST', message, details);
  }

  static unauthorized(message = 'Não autorizado') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Sem permissão') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(resource: string) {
    return new AppError(404, 'NOT_FOUND', `${resource} não encontrado`);
  }

  static conflict(message: string) {
    return new AppError(409, 'CONFLICT', message);
  }

  static validation(details: Record<string, unknown>[]) {
    return new AppError(422, 'VALIDATION_ERROR', 'Dados inválidos', details);
  }

  static tooManyRequests(message = 'Muitas requisições. Tente novamente mais tarde.') {
    return new AppError(429, 'TOO_MANY_REQUESTS', message);
  }

  static internal(message = 'Erro interno do servidor') {
    return new AppError(500, 'INTERNAL_ERROR', message);
  }
}
