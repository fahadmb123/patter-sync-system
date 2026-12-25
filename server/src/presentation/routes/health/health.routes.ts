import { Router } from 'express';
import { handleHealthCheck } from '../../controllers/health/health.controller';

export function createHealthRouter(): Router {
  const router = Router();
  router.get('/', handleHealthCheck);
  return router;
}
