import 'reflect-metadata';
import type { PrismaClient } from '@prisma/client';
import type { ILogger } from './application/interfaces/services/logger.interface';
import { envConfig } from './config/env.config';
import { disconnectPrisma } from './infrastructure/database/prisma.client';
import { parentContainer } from './infrastructure/di/container';
import { createApp } from './presentation/express/app';
import { DI_TOKENS } from './shared/constants/di-tokens';

const logger = parentContainer.resolve<ILogger>(DI_TOKENS.Logger);
const prisma = parentContainer.resolve<PrismaClient>(DI_TOKENS.PrismaClient);
const app = createApp();

const server = app.listen(envConfig.PORT, () => {
  logger.info('PatterSync server listening', {
    port: envConfig.PORT,
    env: envConfig.NODE_ENV,
  });
});

async function shutdown(signal: string): Promise<void> {
  logger.info('Shutting down PatterSync server', { signal });
  server.closeAllConnections?.();
  server.close(async () => {
    await disconnectPrisma(prisma);
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
