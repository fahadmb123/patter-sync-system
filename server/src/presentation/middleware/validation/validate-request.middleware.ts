import type { NextFunction, Request, Response } from 'express';
import type { ZodError, ZodTypeAny } from 'zod';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS } from '../../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import { sendErrorResponse } from '../../responses/api-response';

function formatZodFieldErrors(error: ZodError): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).filter(
      (entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].length > 0,
    ),
  );
}

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      sendErrorResponse(res, {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        success: false,
        code: AUTH_ERROR_CODES.INVALID_INPUT,
        message: AUTH_ERROR_MESSAGES.VALIDATION_FAILED,
        errors: formatZodFieldErrors(result.error),
      });
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      sendErrorResponse(res, {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        success: false,
        code: AUTH_ERROR_CODES.INVALID_INPUT,
        message: AUTH_ERROR_MESSAGES.VALIDATION_FAILED,
        errors: formatZodFieldErrors(result.error),
      });
      return;
    }

    res.locals.validatedQuery = result.data;
    next();
  };
}
