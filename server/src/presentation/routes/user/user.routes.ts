import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { userContainer } from '../../../infrastructure/di/user/user.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { USER_ROUTES } from '../../../shared/constants/routes/user.routes';
import { GetCurrentUserController } from '../../controllers/user/get-current-user.controller';
import { AuthMiddleware } from '../../middleware/auth/auth.middleware';

export function createUserRouter(container: DependencyContainer = userContainer): Router {
  const router = Router();
  const getCurrentUserController = container.resolve<GetCurrentUserController>(
    DI_TOKENS.GetCurrentUserController,
  );
  const authMiddleware = container.resolve<AuthMiddleware>(DI_TOKENS.AuthMiddleware);

  router.get(USER_ROUTES.ME, authMiddleware.handle, getCurrentUserController.handle);

  return router;
}
