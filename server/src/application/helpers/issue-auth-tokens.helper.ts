import type { UserEntity } from '../../domain/entities/user/user.entity';
import type { IRefreshTokenRepository } from '../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import type { ITokenService } from '../interfaces/services/token-service.interface';
import { RefreshTokenMapper } from '../mappers/refresh-token.mapper';

export async function issueAuthTokenPair(
  user: UserEntity,
  tokenService: ITokenService,
  refreshTokenRepository: IRefreshTokenRepository,
): Promise<{ accessToken: string; refreshToken: string }> {
  const payload = { sub: user.id, email: user.email, role: user.role };

  const accessToken = tokenService.signAccessToken(payload);

  const { token: refreshToken, expiresAt } = tokenService.signRefreshToken(payload);

  const tokenHash = tokenService.hashToken(refreshToken);

  await refreshTokenRepository.create(RefreshTokenMapper.toDomain(user.id, tokenHash, expiresAt));

  return { accessToken, refreshToken };
}
