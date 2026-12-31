import type { DependencyContainer } from 'tsyringe';
import type { IForgotPasswordRequestDTO } from '../../../application/dtos/auth/request/forgot-password.request.dto';
import type { ILogoutRequestDTO } from '../../../application/dtos/auth/request/logout.request.dto';
import type { IRefreshTokenRequestDTO } from '../../../application/dtos/auth/request/refresh-token.request.dto';
import type { IResendVerificationRequestDTO } from '../../../application/dtos/auth/request/resend-verification.request.dto';
import type { IResetPasswordRequestDTO } from '../../../application/dtos/auth/request/reset-password.request.dto';
import type { ISignInRequestDTO } from '../../../application/dtos/auth/request/sign-in.request.dto';
import type { ISignUpRequestDTO } from '../../../application/dtos/auth/request/sign-up.request.dto';
import type { IVerifyEmailRequestDTO } from '../../../application/dtos/auth/request/verify-email.request.dto';
import type { IVerifyResetTokenRequestDTO } from '../../../application/dtos/auth/request/verify-reset-token.request.dto';
import type { IForgotPasswordResponseDTO } from '../../../application/dtos/auth/response/forgot-password.response.dto';
import type { ILogoutResponseDTO } from '../../../application/dtos/auth/response/logout.response.dto';
import type { IRefreshTokenResult } from '../../../application/dtos/auth/response/refresh-token.response.dto';
import type { IResendVerificationResponseDTO } from '../../../application/dtos/auth/response/resend-verification.response.dto';
import type { IResetPasswordResponseDTO } from '../../../application/dtos/auth/response/reset-password.response.dto';
import type { ISignInResult } from '../../../application/dtos/auth/response/sign-in.response.dto';
import type { ISignUpResponseDTO } from '../../../application/dtos/auth/response/sign-up.response.dto';
import type { IVerifyEmailResponseDTO } from '../../../application/dtos/auth/response/verify-email.response.dto';
import type { IVerifyResetTokenResponseDTO } from '../../../application/dtos/auth/response/verify-reset-token.response.dto';
import { ForgotPasswordUseCase } from '../../../application/use-cases/auth/forgot-password.use-case';
import { LogoutUseCase } from '../../../application/use-cases/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../../application/use-cases/auth/refresh-token.use-case';
import { ResendVerificationEmailUseCase } from '../../../application/use-cases/auth/resend-verification-email.use-case';
import { ResetPasswordUseCase } from '../../../application/use-cases/auth/reset-password.use-case';
import { SignInUseCase } from '../../../application/use-cases/auth/sign-in.use-case';
import { SignUpUseCase } from '../../../application/use-cases/auth/sign-up.use-case';
import { VerifyEmailUseCase } from '../../../application/use-cases/auth/verify-email.use-case';
import { VerifyResetTokenUseCase } from '../../../application/use-cases/auth/verify-reset-token.use-case';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IEmailVerificationTokenRepository } from '../../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import type { IPasswordResetTokenRepository } from '../../../domain/repositories/data-repository-interfaces/password-reset-token.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { ForgotPasswordController } from '../../../presentation/controllers/auth/forgot-password.controller';
import { LogoutController } from '../../../presentation/controllers/auth/logout.controller';
import { RefreshTokenController } from '../../../presentation/controllers/auth/refresh-token.controller';
import { ResendVerificationController } from '../../../presentation/controllers/auth/resend-verification.controller';
import { ResetPasswordController } from '../../../presentation/controllers/auth/reset-password.controller';
import { SignInController } from '../../../presentation/controllers/auth/sign-in.controller';
import { SignUpController } from '../../../presentation/controllers/auth/sign-up.controller';
import { VerifyEmailController } from '../../../presentation/controllers/auth/verify-email.controller';
import { VerifyResetTokenController } from '../../../presentation/controllers/auth/verify-reset-token.controller';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { AuthDbRepository } from '../../database/repositories/auth-db.repository';
import { EmailVerificationTokenDbRepository } from '../../database/repositories/email-verification-token-db.repository';
import { PasswordResetTokenDbRepository } from '../../database/repositories/password-reset-token-db.repository';
import { RefreshTokenDbRepository } from '../../database/repositories/refresh-token-db.repository';
import { parentContainer } from '../container';

export function createAuthChildContainer(parent: DependencyContainer = parentContainer): DependencyContainer {
  const authChild = parent.createChildContainer();

  authChild.registerSingleton<IAuthRepository>(DI_TOKENS.AuthRepository, AuthDbRepository);

  authChild.registerSingleton<IRefreshTokenRepository>(DI_TOKENS.RefreshTokenRepository, RefreshTokenDbRepository);

  authChild.registerSingleton<IPasswordResetTokenRepository>(
    DI_TOKENS.PasswordResetTokenRepository,
    PasswordResetTokenDbRepository,
  );

  authChild.registerSingleton<IEmailVerificationTokenRepository>(
    DI_TOKENS.EmailVerificationTokenRepository,
    EmailVerificationTokenDbRepository,
  );

  authChild.registerSingleton<IUseCase<ISignUpRequestDTO, ISignUpResponseDTO>>(DI_TOKENS.SignUpUseCase, SignUpUseCase);

  authChild.registerSingleton<IUseCase<ISignInRequestDTO, ISignInResult>>(DI_TOKENS.SignInUseCase, SignInUseCase);

  authChild.registerSingleton<IUseCase<IRefreshTokenRequestDTO, IRefreshTokenResult>>(DI_TOKENS.RefreshTokenUseCase, RefreshTokenUseCase);

  authChild.registerSingleton<IUseCase<ILogoutRequestDTO, ILogoutResponseDTO>>(DI_TOKENS.LogoutUseCase, LogoutUseCase);

  authChild.registerSingleton<IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO>>(DI_TOKENS.ForgotPasswordUseCase, ForgotPasswordUseCase);

  authChild.registerSingleton<IUseCase<IVerifyResetTokenRequestDTO, IVerifyResetTokenResponseDTO>>(
    DI_TOKENS.VerifyResetTokenUseCase,
    VerifyResetTokenUseCase,
  );

  authChild.registerSingleton<IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO>>(DI_TOKENS.VerifyEmailUseCase, VerifyEmailUseCase);

  authChild.registerSingleton<IUseCase<IResendVerificationRequestDTO, IResendVerificationResponseDTO>>(
    DI_TOKENS.ResendVerificationEmailUseCase,
    ResendVerificationEmailUseCase,
  );

  authChild.registerSingleton<IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO>>(DI_TOKENS.ResetPasswordUseCase, ResetPasswordUseCase);

  authChild.registerSingleton<SignUpController>(DI_TOKENS.SignUpController, SignUpController);

  authChild.registerSingleton<SignInController>(DI_TOKENS.SignInController, SignInController);

  authChild.registerSingleton<RefreshTokenController>(DI_TOKENS.RefreshTokenController, RefreshTokenController);

  authChild.registerSingleton<LogoutController>(DI_TOKENS.LogoutController, LogoutController);

  authChild.registerSingleton<ForgotPasswordController>(DI_TOKENS.ForgotPasswordController, ForgotPasswordController);

  authChild.registerSingleton<VerifyResetTokenController>(
    DI_TOKENS.VerifyResetTokenController,
    VerifyResetTokenController,
  );

  authChild.registerSingleton<VerifyEmailController>(
    DI_TOKENS.VerifyEmailController,
    VerifyEmailController,
  );

  authChild.registerSingleton<ResendVerificationController>(
    DI_TOKENS.ResendVerificationController,
    ResendVerificationController,
  );

  authChild.registerSingleton<ResetPasswordController>(DI_TOKENS.ResetPasswordController, ResetPasswordController);

  return authChild;
}

export const authContainer: DependencyContainer = createAuthChildContainer();
