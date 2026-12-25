import type { RefreshTokenEntity } from '../../entities/refresh-token/refresh-token.entity';

export interface IRefreshTokenRepository {
  create(token: RefreshTokenEntity): Promise<RefreshTokenEntity>;

  findByTokenHash(tokenHash: string): Promise<RefreshTokenEntity | null>;

  revokeByTokenHash(tokenHash: string, revokedAt?: Date): Promise<void>;

  revokeAllForUser(userId: string, revokedAt?: Date): Promise<void>;
}
