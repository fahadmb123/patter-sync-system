import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { ISignUpRequestDTO } from '../../dtos/auth/request/sign-up.request.dto';
import type { ISignUpResponseDTO } from '../../dtos/auth/response/sign-up.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { IPasswordHasher } from '../../interfaces/services/password-hasher.interface';
import { AuthMapper } from '../../mappers/auth.mapper';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';

const MIN_PASSWORD_LENGTH = 6;

export class SignUpUseCase implements IUseCase<ISignUpRequestDTO, ISignUpResponseDTO> {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly logger: ILogger,
  ) {}

  public async execute(request: ISignUpRequestDTO): Promise<ISignUpResponseDTO> {
    const normalizedEmail = UserEntity.normalizeEmail(request.email);
    this.logger.info('Auth sign-up requested', { email: normalizedEmail });

    const existingAccount = await this.authRepository.existsByEmail(normalizedEmail);
    if (existingAccount) {
      this.logger.warn('Auth sign-up rejected: duplicate email', { email: normalizedEmail });
      ApplicationError.conflict(
        AUTH_ERROR_MESSAGES.EMAIL_ALREADY_EXISTS,
        AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS,
        { field: 'email' },
      );
    }

    if (!request.password || request.password.trim().length < MIN_PASSWORD_LENGTH) {
      ApplicationError.badRequest(
        AUTH_ERROR_MESSAGES.WEAK_PASSWORD,
        AUTH_ERROR_CODES.INVALID_INPUT,
        { field: 'password', minLength: MIN_PASSWORD_LENGTH },
      );
    }

    const passwordHash = await this.passwordHasher.hash(request.password);
    const userEntity = AuthMapper.toDomain(request, passwordHash);

    const savedUser = await this.authRepository.create(userEntity);
    this.logger.info('Auth sign-up completed', {
      userId: savedUser.id,
      email: savedUser.email,
    });

    return AuthMapper.toSignUpResponseDTO(savedUser);
  }
}
