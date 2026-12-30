import type { NextFunction, Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ITokenService } from '../../../application/interfaces/services/token-service.interface';
import { AUTH_ACCESS_COOKIE_NAME } from '../../../shared/constants/cookies/auth-cookie.constants';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

function extractAccessToken(req: Request): string | undefined {
  const cookieToken = req.cookies?.[AUTH_ACCESS_COOKIE_NAME];

  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) return cookieToken.trim();

  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith('Bearer ')) return authHeader.slice(7).trim() || undefined;

  return undefined;
}

@injectable()
export class AuthMiddleware {
  constructor(@inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService) {}

  public handle = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const token = extractAccessToken(req);

      if (!token) ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.UNAUTHORIZED, AUTH_ERROR_CODES.UNAUTHORIZED);

      res.locals.authUser = this._tokenService.verifyAccessToken(token);

      next();
    } catch (error) {
      next(error);
    }
  };
}
