import { inject, injectable } from 'tsyringe';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { ISignInRequestDTO } from '../../dtos/auth/request/sign-in.request.dto';
import type { ISignInResult } from '../../dtos/auth/response/sign-in.response.dto';
import { ApplicationError } from '../../errors/application.error';
import { issueAuthTokenPair } from '../../helpers/issue-auth-tokens.helper';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { IPasswordHasher } from '../../interfaces/services/password-hasher.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class SignInUseCase implements IUseCase<ISignInRequestDTO, ISignInResult> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly _refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.PasswordHasher) private readonly _passwordHasher: IPasswordHasher,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: ISignInRequestDTO): Promise<ISignInResult> {
    const normalizedEmail = UserEntity.normalizeEmail(request.email);

    this._logger.info(AUTH_LOG_MESSAGES.SIGN_IN_REQUESTED, { email: normalizedEmail });

    const user = await this._authRepository.findByEmail(normalizedEmail);

    const passwordValid = user ? await this._passwordHasher.compare(request.password, user.passwordHash) : false;

    if (!user || !passwordValid) {
      this._logger.warn(AUTH_LOG_MESSAGES.SIGN_IN_FAILED, { email: normalizedEmail });

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS, AUTH_ERROR_CODES.INVALID_CREDENTIALS);
    }

    if (!user.isEmailVerified) {
      this._logger.warn(AUTH_LOG_MESSAGES.SIGN_IN_FAILED, {
        email: normalizedEmail,
        reason: 'email_not_verified',
      });

      ApplicationError.forbidden(
        AUTH_ERROR_MESSAGES.EMAIL_NOT_VERIFIED,
        AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED,
      );
    }

    const { accessToken, refreshToken } = await issueAuthTokenPair(user, this._tokenService, this._refreshTokenRepository);

    this._logger.info(AUTH_LOG_MESSAGES.SIGN_IN_COMPLETED, { userId: user.id, email: user.email });

    return { accessToken, refreshToken, response: AuthMapper.toSignInResponseDTO(user) };
  }
}
