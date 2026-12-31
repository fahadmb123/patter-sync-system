import { inject, injectable } from 'tsyringe';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IEmailVerificationTokenRepository } from '../../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_FIELDS,
  AUTH_LOG_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';
import { AUTH_SUCCESS_MESSAGES } from '../../../shared/constants/messages/success/auth.success-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { ISignUpRequestDTO } from '../../dtos/auth/request/sign-up.request.dto';
import type { ISignUpResponseDTO } from '../../dtos/auth/response/sign-up.response.dto';
import { ApplicationError } from '../../errors/application.error';
import { dispatchEmailVerificationLink } from '../../helpers/send-email-verification.helper';
import type { IEmailService } from '../../interfaces/services/email-service.interface';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { IPasswordHasher } from '../../interfaces/services/password-hasher.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class SignUpUseCase implements IUseCase<ISignUpRequestDTO, ISignUpResponseDTO> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.EmailVerificationTokenRepository)
    private readonly _emailVerificationTokenRepository: IEmailVerificationTokenRepository,
    @inject(DI_TOKENS.PasswordHasher) private readonly _passwordHasher: IPasswordHasher,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.EmailService) private readonly _emailService: IEmailService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: ISignUpRequestDTO): Promise<ISignUpResponseDTO> {
    const normalizedEmail = UserEntity.normalizeEmail(request.email);

    this._logger.info(AUTH_LOG_MESSAGES.SIGN_UP_REQUESTED, { email: normalizedEmail });

    if (await this._authRepository.existsByEmail(normalizedEmail)) {
      this._logger.warn(AUTH_LOG_MESSAGES.SIGN_UP_DUPLICATE_EMAIL, { email: normalizedEmail });

      ApplicationError.conflict(AUTH_ERROR_MESSAGES.EMAIL_ALREADY_EXISTS, AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS, { field: AUTH_FIELDS.EMAIL });
    }

    if (!request.password || request.password.trim().length < AUTH_VALIDATION_RULES.MIN_PASSWORD_LENGTH) {
      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.WEAK_PASSWORD, AUTH_ERROR_CODES.INVALID_INPUT, {
        field: AUTH_FIELDS.PASSWORD,
        minLength: AUTH_VALIDATION_RULES.MIN_PASSWORD_LENGTH,
      });
    }

    const passwordHash = await this._passwordHasher.hash(request.password);

    const savedUser = await this._authRepository.create(AuthMapper.toDomain(request, passwordHash));

    try {
      await dispatchEmailVerificationLink({
        user: savedUser,
        verificationTokenRepository: this._emailVerificationTokenRepository,
        tokenService: this._tokenService,
        emailService: this._emailService,
      });
    } catch (error) {
      await this._authRepository.deleteById(savedUser.id).catch(() => undefined);
      throw error;
    }

    this._logger.info(AUTH_LOG_MESSAGES.VERIFICATION_EMAIL_SENT, {
      userId: savedUser.id,
      email: savedUser.email,
    });

    this._logger.info(AUTH_LOG_MESSAGES.SIGN_UP_COMPLETED, { userId: savedUser.id, email: savedUser.email });

    return AuthMapper.toSignUpResponseDTO(savedUser, AUTH_SUCCESS_MESSAGES.SIGN_UP_VERIFICATION_SENT);
  }
}
