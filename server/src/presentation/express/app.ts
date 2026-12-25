import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import { envConfig } from '../../config/env.config';
import { authContainer } from '../../infrastructure/di/auth/auth.di';
import { parentContainer } from '../../infrastructure/di/container';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS } from '../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';
import { API_ROUTE_PREFIXES } from '../../shared/constants/routes/api.routes';
import { ErrorMiddleware } from '../middleware/error/error.middleware';
import { sendErrorResponse } from '../responses/api-response';
import { createAuthRouter } from '../routes/auth/auth.routes';
import { createHealthRouter } from '../routes/health/health.routes';

export function createApp(): Express {
  const app = express();
  const allowedOrigins = envConfig.CORS_ORIGIN.split(',').map((origin) => origin.trim());
  const errorMiddleware = parentContainer.resolve<ErrorMiddleware>(DI_TOKENS.ErrorMiddleware);

  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use(API_ROUTE_PREFIXES.HEALTH, createHealthRouter(parentContainer));
  app.use(API_ROUTE_PREFIXES.AUTH, createAuthRouter(authContainer));

  app.use((req, res) =>
    sendErrorResponse(res, {
      statusCode: HTTP_STATUS.NOT_FOUND,
      success: false,
      code: AUTH_ERROR_CODES.ROUTE_NOT_FOUND,
      message: `${AUTH_ERROR_MESSAGES.ROUTE_NOT_FOUND} (${req.method} ${req.originalUrl})`,
    }),
  );

  app.use(errorMiddleware.handle);

  return app;
}
