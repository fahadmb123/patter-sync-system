import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../application/errors/application.error';
import type {
  ISignedRefreshToken,
  ITokenPayload,
  ITokenService,
  TokenType,
} from '../../application/interfaces/services/token-service.interface';
import { envConfig } from '../../config/env.config';
import { UserRole } from '../../domain/enums/user-role.enum';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class JwtTokenService implements ITokenService {
  constructor(
    @inject(DI_TOKENS.JwtSecret) private readonly _accessSecret: string = envConfig.JWT_SECRET,
    @inject(DI_TOKENS.JwtRefreshSecret) private readonly _refreshSecret: string = envConfig.JWT_REFRESH_SECRET,
    @inject(DI_TOKENS.JwtAccessExpiresIn) private readonly _accessExpiresIn: string = envConfig.JWT_ACCESS_EXPIRES_IN,
    @inject(DI_TOKENS.JwtRefreshExpiresIn) private readonly _refreshExpiresIn: string = envConfig.JWT_REFRESH_EXPIRES_IN,
  ) {}

  public signAccessToken(payload: ITokenPayload): string {
    const options: SignOptions = { expiresIn: this._accessExpiresIn as SignOptions['expiresIn'] };

    return jwt.sign({ sub: payload.sub, email: payload.email, role: payload.role, tokenType: 'access' }, this._accessSecret, options);
  }

  public signRefreshToken(payload: ITokenPayload): ISignedRefreshToken {
    const jti = randomUUID();

    const options: SignOptions = { expiresIn: this._refreshExpiresIn as SignOptions['expiresIn'], jwtid: jti };

    const token = jwt.sign({ sub: payload.sub, email: payload.email, role: payload.role, tokenType: 'refresh' }, this._refreshSecret, options);

    const decoded = jwt.decode(token) as JwtPayload | null;

    const expiresAt = typeof decoded?.exp === 'number' ? new Date(decoded.exp * 1000) : new Date(Date.now() + envConfig.REFRESH_COOKIE_MAX_AGE_MS);

    return { token, expiresAt };
  }

  public verifyAccessToken(token: string): ITokenPayload { return this.verifyWithSecret(token, this._accessSecret, 'access'); }

  public verifyRefreshToken(token: string): ITokenPayload { return this.verifyWithSecret(token, this._refreshSecret, 'refresh'); }

  public hashToken(token: string): string { return createHash('sha256').update(token).digest('hex'); }

  public verifyPkceChallenge(codeVerifier: string, codeChallenge: string): boolean {
    const computed = createHash('sha256').update(codeVerifier).digest('base64url');

    const a = Buffer.from(computed);

    const b = Buffer.from(codeChallenge);

    return a.length === b.length && timingSafeEqual(a, b);
  }

  private verifyWithSecret(token: string, secret: string, expectedType: TokenType): ITokenPayload {
    try {
      const decoded = jwt.verify(token, secret) as JwtPayload | string;

      if (typeof decoded === 'string' || !decoded.sub || typeof decoded.email !== 'string' || decoded.tokenType !== expectedType) {
        ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
      }

      return {
        sub: decoded.sub,
        email: decoded.email,
        role: decoded.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER,
        tokenType: expectedType,
        ...(typeof decoded.jti === 'string' ? { jti: decoded.jti } : {}),
      };
    } catch (error) {
      if (error instanceof ApplicationError) throw error;

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
    }
  }
}
