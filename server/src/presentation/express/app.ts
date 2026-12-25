import cors from 'cors';
import express, { type Express } from 'express';
import { envConfig } from '../../config/env.config';
import { authContainer } from '../../infrastructure/di/auth/auth.di';
import { parentContainer } from '../../infrastructure/di/container';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { HTTP_STATUS } from '../../shared/constants/http-status';
import { ErrorMiddleware } from '../middleware/error/error.middleware';
import { sendErrorResponse } from '../responses/api-response';
import { createAuthRouter } from '../routes/auth/auth.routes';
import { createHealthRouter } from '../routes/health/health.routes';

export function createApp(): Express {
  const app = express();
  const allowedOrigins = envConfig.CORS_ORIGIN.split(',').map((origin) => origin.trim());
  const errorMiddleware = parentContainer.resolve<ErrorMiddleware>(
    DI_TOKENS.ErrorMiddleware,
  );

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/health', createHealthRouter(parentContainer));
  app.use('/api/auth', createAuthRouter(authContainer));

  app.use((req, res) => {
    sendErrorResponse(res, {
      statusCode: HTTP_STATUS.NOT_FOUND,
      success: false,
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} was not found.`,
    });
  });

  app.use(errorMiddleware.handle);

  return app;
}
