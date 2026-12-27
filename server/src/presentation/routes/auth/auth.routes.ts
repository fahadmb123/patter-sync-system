import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { authContainer } from '../../../infrastructure/di/auth/auth.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ROUTES } from '../../../shared/constants/routes/auth.routes';
import { LogoutController } from '../../controllers/auth/logout.controller';
import { RefreshTokenController } from '../../controllers/auth/refresh-token.controller';
import { SignInController } from '../../controllers/auth/sign-in.controller';
import { SignUpController } from '../../controllers/auth/sign-up.controller';
import { validateBody } from '../../middleware/validation/validate-request.middleware';
import { signInBodySchema } from '../../validators/auth/sign-in.validator';
import { signUpBodySchema } from '../../validators/auth/sign-up.validator';

export function createAuthRouter(container: DependencyContainer = authContainer): Router {
  const router = Router();
  const signUpController = container.resolve<SignUpController>(DI_TOKENS.SignUpController);
  const signInController = container.resolve<SignInController>(DI_TOKENS.SignInController);
  const refreshTokenController = container.resolve<RefreshTokenController>(DI_TOKENS.RefreshTokenController);
  const logoutController = container.resolve<LogoutController>(DI_TOKENS.LogoutController);

  router.post(AUTH_ROUTES.SIGN_UP, validateBody(signUpBodySchema), signUpController.handle);

  router.post(AUTH_ROUTES.SIGN_IN, validateBody(signInBodySchema), signInController.handle);

  router.post(AUTH_ROUTES.REFRESH, refreshTokenController.handle);

  router.post(AUTH_ROUTES.LOGOUT, logoutController.handle);

  return router;
}
