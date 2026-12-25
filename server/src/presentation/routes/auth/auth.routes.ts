import { Router } from 'express';
import { signUpUseCase } from '../../../infrastructure/di/auth/auth.di';
import { SignUpController } from '../../controllers/auth/sign-up.controller';
import { validateBody } from '../../middleware/validation/validate-request.middleware';
import { signUpBodySchema } from '../../validators/auth/sign-up.validator';

export function createAuthRouter(): Router {
  const router = Router();
  const signUpController = new SignUpController(signUpUseCase);

  router.post('/signup', validateBody(signUpBodySchema), signUpController.handle);

  return router;
}
