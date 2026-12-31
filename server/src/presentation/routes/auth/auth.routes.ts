import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { authContainer } from '../../../infrastructure/di/auth/auth.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ROUTES } from '../../../shared/constants/routes/auth.routes';
import { ForgotPasswordController } from '../../controllers/auth/forgot-password.controller';
import { LogoutController } from '../../controllers/auth/logout.controller';
import { RefreshTokenController } from '../../controllers/auth/refresh-token.controller';
import { ResendVerificationController } from '../../controllers/auth/resend-verification.controller';
import { ResetPasswordController } from '../../controllers/auth/reset-password.controller';
import { SignInController } from '../../controllers/auth/sign-in.controller';
import { SignUpController } from '../../controllers/auth/sign-up.controller';
import { VerifyEmailController } from '../../controllers/auth/verify-email.controller';
import { VerifyResetTokenController } from '../../controllers/auth/verify-reset-token.controller';
import { validateBody, validateQuery } from '../../middleware/validation/validate-request.middleware';
import { forgotPasswordBodySchema } from '../../validators/auth/forgot-password.validator';
import {
  resetPasswordBodySchema,
  verifyResetTokenQuerySchema,
} from '../../validators/auth/reset-password.validator';
import { signInBodySchema } from '../../validators/auth/sign-in.validator';
import { signUpBodySchema } from '../../validators/auth/sign-up.validator';
import {
  resendVerificationBodySchema,
  verifyEmailBodySchema,
} from '../../validators/auth/verify-email.validator';

export function createAuthRouter(container: DependencyContainer = authContainer): Router {
  const router = Router();
  const signUpController = container.resolve<SignUpController>(DI_TOKENS.SignUpController);
  const signInController = container.resolve<SignInController>(DI_TOKENS.SignInController);
  const refreshTokenController = container.resolve<RefreshTokenController>(DI_TOKENS.RefreshTokenController);
  const logoutController = container.resolve<LogoutController>(DI_TOKENS.LogoutController);
  const forgotPasswordController = container.resolve<ForgotPasswordController>(DI_TOKENS.ForgotPasswordController);
  const verifyResetTokenController = container.resolve<VerifyResetTokenController>(
    DI_TOKENS.VerifyResetTokenController,
  );
  const verifyEmailController = container.resolve<VerifyEmailController>(
    DI_TOKENS.VerifyEmailController,
  );
  const resendVerificationController = container.resolve<ResendVerificationController>(
    DI_TOKENS.ResendVerificationController,
  );
  const resetPasswordController = container.resolve<ResetPasswordController>(DI_TOKENS.ResetPasswordController);

  router.post(AUTH_ROUTES.SIGN_UP, validateBody(signUpBodySchema), signUpController.handle);

  router.post(AUTH_ROUTES.SIGN_IN, validateBody(signInBodySchema), signInController.handle);

  router.post(AUTH_ROUTES.REFRESH, refreshTokenController.handle);

  router.post(AUTH_ROUTES.LOGOUT, logoutController.handle);

  router.post(AUTH_ROUTES.FORGOT_PASSWORD, validateBody(forgotPasswordBodySchema), forgotPasswordController.handle);

  router.post(AUTH_ROUTES.VERIFY_EMAIL, validateBody(verifyEmailBodySchema), verifyEmailController.handle);

  router.post(
    AUTH_ROUTES.RESEND_VERIFICATION,
    validateBody(resendVerificationBodySchema),
    resendVerificationController.handle,
  );

  router.get(AUTH_ROUTES.RESET_PASSWORD, validateQuery(verifyResetTokenQuerySchema), verifyResetTokenController.handle);

  router.post(AUTH_ROUTES.RESET_PASSWORD, validateBody(resetPasswordBodySchema), resetPasswordController.handle);

  return router;
}
