import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS } from '../../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import { sendErrorResponse } from '../../responses/api-response';

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = Object.fromEntries(
        Object.entries(result.error.flatten().fieldErrors).filter(
          (entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].length > 0,
        ),
      );

      sendErrorResponse(res, {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        success: false,
        code: AUTH_ERROR_CODES.INVALID_INPUT,
        message: AUTH_ERROR_MESSAGES.VALIDATION_FAILED,
        errors,
      });
      return;
    }

    req.body = result.data;
    next();
  };
}
