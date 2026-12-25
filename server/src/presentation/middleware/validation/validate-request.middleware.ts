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
      const flattened = result.error.flatten().fieldErrors;
      const fieldErrors: Record<string, string[]> = {};
      for (const [key, messages] of Object.entries(flattened)) {
        if (Array.isArray(messages) && messages.length > 0) {
          fieldErrors[key] = messages;
        }
      }

      sendErrorResponse(res, {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        success: false,
        code: AUTH_ERROR_CODES.INVALID_INPUT,
        message: AUTH_ERROR_MESSAGES.VALIDATION_FAILED,
        errors: fieldErrors,
      });
      return;
    }

    req.body = result.data;
    next();
  };
}
