import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../application/errors/application.error';
import type { ITokenPayload, ITokenService } from '../../application/interfaces/services/token-service.interface';
import { envConfig } from '../../config/env.config';
import { UserRole } from '../../domain/enums/user-role.enum';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class JwtTokenService implements ITokenService {
  constructor(
    @inject(DI_TOKENS.JwtSecret) private readonly secret: string = envConfig.JWT_SECRET,
    @inject(DI_TOKENS.JwtExpiresIn) private readonly expiresIn: string = envConfig.JWT_EXPIRES_IN,
  ) {}

  public sign(payload: ITokenPayload): string {
    const options: SignOptions = { expiresIn: this.expiresIn as SignOptions['expiresIn'] };

    return jwt.sign(payload, this.secret, options);
  }

  public verify(token: string): ITokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret) as JwtPayload | string;

      if (typeof decoded === 'string' || !decoded.sub || typeof decoded.email !== 'string') {
        ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
      }

      return {
        sub: decoded.sub,
        email: decoded.email,
        role: decoded.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER,
      };
    } catch (error) {
      if (error instanceof ApplicationError) throw error;

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
    }
  }
}
