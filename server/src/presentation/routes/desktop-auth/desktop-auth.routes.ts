import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { desktopAuthContainer } from '../../../infrastructure/di/desktop-auth/desktop-auth.di';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { DESKTOP_AUTH_ROUTES } from '../../../shared/constants/routes/desktop-auth.routes';
import { CreateDesktopAuthCodeController } from '../../controllers/desktop-auth/create-desktop-code.controller';
import { ExchangeDesktopAuthCodeController } from '../../controllers/desktop-auth/exchange-desktop-code.controller';
import { AuthMiddleware } from '../../middleware/auth/auth.middleware';
import { validateBody } from '../../middleware/validation/validate-request.middleware';
import { createDesktopCodeBodySchema } from '../../validators/desktop-auth/create-desktop-code.validator';
import { exchangeDesktopCodeBodySchema } from '../../validators/desktop-auth/exchange-desktop-code.validator';

export function createDesktopAuthRouter(
  container: DependencyContainer = desktopAuthContainer,
): Router {
  const router = Router();
  const createDesktopAuthCodeController = container.resolve<CreateDesktopAuthCodeController>(
    DI_TOKENS.CreateDesktopAuthCodeController,
  );
  const exchangeDesktopAuthCodeController = container.resolve<ExchangeDesktopAuthCodeController>(
    DI_TOKENS.ExchangeDesktopAuthCodeController,
  );
  const authMiddleware = container.resolve<AuthMiddleware>(DI_TOKENS.AuthMiddleware);

  router.post(
    DESKTOP_AUTH_ROUTES.DESKTOP_CODE,
    authMiddleware.handle,
    validateBody(createDesktopCodeBodySchema),
    createDesktopAuthCodeController.handle,
  );

  router.post(
    DESKTOP_AUTH_ROUTES.DESKTOP_EXCHANGE,
    validateBody(exchangeDesktopCodeBodySchema),
    exchangeDesktopAuthCodeController.handle,
  );

  return router;
}
