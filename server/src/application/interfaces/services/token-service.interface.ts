import type { UserRole } from '../../../domain/enums/user-role.enum';

export type TokenType = 'access' | 'refresh';

export interface ITokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  tokenType?: TokenType;
  jti?: string;
}

export interface ISignedRefreshToken {
  token: string;
  expiresAt: Date;
}

export interface ITokenService {
  signAccessToken(payload: ITokenPayload): string;

  signRefreshToken(payload: ITokenPayload): ISignedRefreshToken;

  verifyAccessToken(token: string): ITokenPayload;

  verifyRefreshToken(token: string): ITokenPayload;

  hashToken(token: string): string;

  verifyPkceChallenge(codeVerifier: string, codeChallenge: string): boolean;
}
