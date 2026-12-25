import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { parentContainer } from '../../../infrastructure/di/container';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { HEALTH_ROUTES } from '../../../shared/constants/routes/api.routes';
import { HealthController } from '../../controllers/health/health.controller';

export function createHealthRouter(
  container: DependencyContainer = parentContainer,
): Router {
  const router = Router();
  const healthController = container.resolve<HealthController>(
    DI_TOKENS.HealthController,
  );
  router.get(HEALTH_ROUTES.CHECK, healthController.handle);
  return router;
}
