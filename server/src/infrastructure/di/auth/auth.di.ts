import type { DependencyContainer } from 'tsyringe';
import type { ICreateDesktopCodeRequestDTO } from '../../../application/dtos/auth/request/create-desktop-code.request.dto';
import type { IExchangeDesktopCodeRequestDTO } from '../../../application/dtos/auth/request/exchange-desktop-code.request.dto';
import type { IForgotPasswordRequestDTO } from '../../../application/dtos/auth/request/forgot-password.request.dto';
import type { IGetCurrentUserRequestDTO } from '../../../application/dtos/auth/request/get-current-user.request.dto';
import type { ILogoutRequestDTO } from '../../../application/dtos/auth/request/logout.request.dto';
import type { IRefreshTokenRequestDTO } from '../../../application/dtos/auth/request/refresh-token.request.dto';
import type { IResetPasswordRequestDTO } from '../../../application/dtos/auth/request/reset-password.request.dto';
import type { ISignInRequestDTO } from '../../../application/dtos/auth/request/sign-in.request.dto';
import type { ISignUpRequestDTO } from '../../../application/dtos/auth/request/sign-up.request.dto';
import type { IVerifyEmailRequestDTO } from '../../../application/dtos/auth/request/verify-email.request.dto';
import type { ICreateDesktopCodeResponseDTO } from '../../../application/dtos/auth/response/create-desktop-code.response.dto';
import type { ICurrentUserResponseDTO } from '../../../application/dtos/auth/response/current-user.response.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../../../application/dtos/auth/response/exchange-desktop-code.response.dto';
import type { IForgotPasswordResponseDTO } from '../../../application/dtos/auth/response/forgot-password.response.dto';
import type { ILogoutResponseDTO } from '../../../application/dtos/auth/response/logout.response.dto';
import type { IRefreshTokenResult } from '../../../application/dtos/auth/response/refresh-token.response.dto';
import type { IResetPasswordResponseDTO } from '../../../application/dtos/auth/response/reset-password.response.dto';
import type { ISignInResult } from '../../../application/dtos/auth/response/sign-in.response.dto';
import type { ISignUpResponseDTO } from '../../../application/dtos/auth/response/sign-up.response.dto';
import type { IVerifyEmailResponseDTO } from '../../../application/dtos/auth/response/verify-email.response.dto';
import { CreateDesktopAuthCodeUseCase } from '../../../application/use-cases/auth/create-desktop-code.use-case';
import { ExchangeDesktopAuthCodeUseCase } from '../../../application/use-cases/auth/exchange-desktop-code.use-case';
import { ForgotPasswordUseCase } from '../../../application/use-cases/auth/forgot-password.use-case';
import { GetCurrentUserUseCase } from '../../../application/use-cases/auth/get-current-user.use-case';
import { LogoutUseCase } from '../../../application/use-cases/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../../application/use-cases/auth/refresh-token.use-case';
import { ResetPasswordUseCase } from '../../../application/use-cases/auth/reset-password.use-case';
import { SignInUseCase } from '../../../application/use-cases/auth/sign-in.use-case';
import { SignUpUseCase } from '../../../application/use-cases/auth/sign-up.use-case';
import { VerifyEmailUseCase } from '../../../application/use-cases/auth/verify-email.use-case';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { CreateDesktopAuthCodeController } from '../../../presentation/controllers/auth/create-desktop-code.controller';
import { ExchangeDesktopAuthCodeController } from '../../../presentation/controllers/auth/exchange-desktop-code.controller';
import { GetCurrentUserController } from '../../../presentation/controllers/auth/get-current-user.controller';
import { LogoutController } from '../../../presentation/controllers/auth/logout.controller';
import { RefreshTokenController } from '../../../presentation/controllers/auth/refresh-token.controller';
import { SignInController } from '../../../presentation/controllers/auth/sign-in.controller';
import { SignUpController } from '../../../presentation/controllers/auth/sign-up.controller';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import { AuthDbRepository } from '../../database/repositories/auth-db.repository';
import { DesktopAuthCodeDbRepository } from '../../database/repositories/desktop-auth-code-db.repository';
import { RefreshTokenDbRepository } from '../../database/repositories/refresh-token-db.repository';
import { parentContainer } from '../container';

export function createAuthChildContainer(parent: DependencyContainer = parentContainer): DependencyContainer {
  const authChild = parent.createChildContainer();

  authChild.registerSingleton<IAuthRepository>(DI_TOKENS.AuthRepository, AuthDbRepository);

  authChild.registerSingleton<IRefreshTokenRepository>(DI_TOKENS.RefreshTokenRepository, RefreshTokenDbRepository);

  authChild.registerSingleton<IDesktopAuthCodeRepository>(DI_TOKENS.DesktopAuthCodeRepository, DesktopAuthCodeDbRepository);

  authChild.registerSingleton<IUseCase<ISignUpRequestDTO, ISignUpResponseDTO>>(DI_TOKENS.SignUpUseCase, SignUpUseCase);

  authChild.registerSingleton<IUseCase<ISignInRequestDTO, ISignInResult>>(DI_TOKENS.SignInUseCase, SignInUseCase);

  authChild.registerSingleton<IUseCase<IRefreshTokenRequestDTO, IRefreshTokenResult>>(DI_TOKENS.RefreshTokenUseCase, RefreshTokenUseCase);

  authChild.registerSingleton<IUseCase<ILogoutRequestDTO, ILogoutResponseDTO>>(DI_TOKENS.LogoutUseCase, LogoutUseCase);

  authChild.registerSingleton<IUseCase<IGetCurrentUserRequestDTO, ICurrentUserResponseDTO>>(DI_TOKENS.GetCurrentUserUseCase, GetCurrentUserUseCase);

  authChild.registerSingleton<IUseCase<ICreateDesktopCodeRequestDTO, ICreateDesktopCodeResponseDTO>>(DI_TOKENS.CreateDesktopAuthCodeUseCase, CreateDesktopAuthCodeUseCase);

  authChild.registerSingleton<IUseCase<IExchangeDesktopCodeRequestDTO, IExchangeDesktopCodeResponseDTO>>(DI_TOKENS.ExchangeDesktopAuthCodeUseCase, ExchangeDesktopAuthCodeUseCase);

  authChild.registerSingleton<IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO>>(DI_TOKENS.ForgotPasswordUseCase, ForgotPasswordUseCase);

  authChild.registerSingleton<IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO>>(DI_TOKENS.VerifyEmailUseCase, VerifyEmailUseCase);

  authChild.registerSingleton<IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO>>(DI_TOKENS.ResetPasswordUseCase, ResetPasswordUseCase);

  authChild.registerSingleton<SignUpController>(DI_TOKENS.SignUpController, SignUpController);

  authChild.registerSingleton<SignInController>(DI_TOKENS.SignInController, SignInController);

  authChild.registerSingleton<RefreshTokenController>(DI_TOKENS.RefreshTokenController, RefreshTokenController);

  authChild.registerSingleton<LogoutController>(DI_TOKENS.LogoutController, LogoutController);

  authChild.registerSingleton<GetCurrentUserController>(DI_TOKENS.GetCurrentUserController, GetCurrentUserController);

  authChild.registerSingleton<CreateDesktopAuthCodeController>(DI_TOKENS.CreateDesktopAuthCodeController, CreateDesktopAuthCodeController);

  authChild.registerSingleton<ExchangeDesktopAuthCodeController>(DI_TOKENS.ExchangeDesktopAuthCodeController, ExchangeDesktopAuthCodeController);

  return authChild;
}

export const authContainer: DependencyContainer = createAuthChildContainer();
