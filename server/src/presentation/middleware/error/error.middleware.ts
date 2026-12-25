import type { NextFunction, Request, Response } from 'express';
import { ApplicationError } from '../../../application/errors/application.error';
import { DomainError } from '../../../domain/errors/domain.error';
import { appLogger } from '../../../infrastructure/logging/winston.logger';
import { HTTP_STATUS } from '../../../shared/constants/http-status';
import { sendErrorResponse } from '../../responses/api-response';

export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ApplicationError || err instanceof DomainError) {
    const details = err instanceof ApplicationError ? err.details : undefined;

    appLogger.warn('Handled application/domain error', {
      path: req.originalUrl,
      method: req.method,
      code: err.code,
      statusCode: err.statusCode,
      ...(details ? { details } : {}),
    });

    sendErrorResponse(res, {
      statusCode: err.statusCode,
      success: false,
      code: err.code,
      message: err.message,
      ...(details ? { details } : {}),
    });
    return;
  }

  appLogger.error('Unhandled server error', {
    path: req.originalUrl,
    method: req.method,
    error: err instanceof Error ? err.message : String(err),
  });

  sendErrorResponse(res, {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected server error occurred.',
  });
}
