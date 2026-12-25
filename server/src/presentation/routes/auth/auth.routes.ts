import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { authContainer } from '../../../infrastructure/di/auth/auth.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { SignUpController } from '../../controllers/auth/sign-up.controller';
import { validateBody } from '../../middleware/validation/validate-request.middleware';
import { signUpBodySchema } from '../../validators/auth/sign-up.validator';

export function createAuthRouter(container: DependencyContainer = authContainer): Router {
  const router = Router();
  const signUpController = container.resolve<SignUpController>(DI_TOKENS.SignUpController);

  router.post('/signup', validateBody(signUpBodySchema), signUpController.handle);

  return router;
}
