import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { authContainer } from '../../../infrastructure/di/auth/auth.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ROUTES } from '../../../shared/constants/routes/auth.routes';
import { CreateDesktopAuthCodeController } from '../../controllers/auth/create-desktop-code.controller';
import { ExchangeDesktopAuthCodeController } from '../../controllers/auth/exchange-desktop-code.controller';
import { GetCurrentUserController } from '../../controllers/auth/get-current-user.controller';
import { LogoutController } from '../../controllers/auth/logout.controller';
import { RefreshTokenController } from '../../controllers/auth/refresh-token.controller';
import { SignInController } from '../../controllers/auth/sign-in.controller';
import { SignUpController } from '../../controllers/auth/sign-up.controller';
import { AuthMiddleware } from '../../middleware/auth/auth.middleware';
import { validateBody } from '../../middleware/validation/validate-request.middleware';
import { createDesktopCodeBodySchema } from '../../validators/auth/create-desktop-code.validator';
import { exchangeDesktopCodeBodySchema } from '../../validators/auth/exchange-desktop-code.validator';
import { signInBodySchema } from '../../validators/auth/sign-in.validator';
import { signUpBodySchema } from '../../validators/auth/sign-up.validator';

export function createAuthRouter(container: DependencyContainer = authContainer): Router {
  const router = Router();
  const signUpController = container.resolve<SignUpController>(DI_TOKENS.SignUpController);
  const signInController = container.resolve<SignInController>(DI_TOKENS.SignInController);
  const refreshTokenController = container.resolve<RefreshTokenController>(DI_TOKENS.RefreshTokenController);
  const logoutController = container.resolve<LogoutController>(DI_TOKENS.LogoutController);
  const getCurrentUserController = container.resolve<GetCurrentUserController>(DI_TOKENS.GetCurrentUserController);
  const createDesktopAuthCodeController = container.resolve<CreateDesktopAuthCodeController>(
    DI_TOKENS.CreateDesktopAuthCodeController,
  );
  const exchangeDesktopAuthCodeController = container.resolve<ExchangeDesktopAuthCodeController>(
    DI_TOKENS.ExchangeDesktopAuthCodeController,
  );
  const authMiddleware = container.resolve<AuthMiddleware>(DI_TOKENS.AuthMiddleware);

  router.post(AUTH_ROUTES.SIGN_UP, validateBody(signUpBodySchema), signUpController.handle);

  router.post(AUTH_ROUTES.SIGN_IN, validateBody(signInBodySchema), signInController.handle);

  router.post(AUTH_ROUTES.REFRESH, refreshTokenController.handle);

  router.post(AUTH_ROUTES.LOGOUT, logoutController.handle);

  router.get(AUTH_ROUTES.ME, authMiddleware.handle, getCurrentUserController.handle);

  router.post(
    AUTH_ROUTES.DESKTOP_CODE,
    authMiddleware.handle,
    validateBody(createDesktopCodeBodySchema),
    createDesktopAuthCodeController.handle,
  );

  router.post(
    AUTH_ROUTES.DESKTOP_EXCHANGE,
    validateBody(exchangeDesktopCodeBodySchema),
    exchangeDesktopAuthCodeController.handle,
  );

  return router;
}
