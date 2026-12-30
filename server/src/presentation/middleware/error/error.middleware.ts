import type { NextFunction, Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { DomainError } from '../../../domain/errors/domain.error';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS } from '../../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import { sendErrorResponse } from '../../responses/api-response';

@injectable()
export class ErrorMiddleware {
  constructor(@inject(DI_TOKENS.Logger) private readonly _logger: ILogger) {}

  public handle = (
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction,
  ): void => {
    if (err instanceof ApplicationError || err instanceof DomainError) {
      const details = err instanceof ApplicationError ? err.details : undefined;

      this._logger.warn('Handled application/domain error', {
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

    this._logger.error('Unhandled server error', {
      path: req.originalUrl,
      method: req.method,
      error: err instanceof Error ? err.message : String(err),
    });

    sendErrorResponse(res, {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      success: false,
      code: AUTH_ERROR_CODES.INTERNAL_SERVER_ERROR,
      message: AUTH_ERROR_MESSAGES.UNEXPECTED_SERVER_ERROR,
    });
  };
}
