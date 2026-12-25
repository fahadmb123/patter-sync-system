import { Router } from 'express';
import type { DependencyContainer } from 'tsyringe';
import { parentContainer } from '../../../infrastructure/di/container';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { HealthController } from '../../controllers/health/health.controller';

export function createHealthRouter(
  container: DependencyContainer = parentContainer,
): Router {
  const router = Router();
  const healthController = container.resolve<HealthController>(
    DI_TOKENS.HealthController,
  );
  router.get('/', healthController.handle);
  return router;
}
