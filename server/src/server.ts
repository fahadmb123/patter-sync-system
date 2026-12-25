import { envConfig } from './config/env.config';
import { disconnectPrisma } from './infrastructure/database/prisma.client';
import { appLogger } from './infrastructure/logging/winston.logger';
import { createApp } from './presentation/express/app';

const app = createApp();

const server = app.listen(envConfig.PORT, () => {
  appLogger.info('PatterSync server listening', {
    port: envConfig.PORT,
    env: envConfig.NODE_ENV,
  });
});

async function shutdown(signal: string): Promise<void> {
  appLogger.info('Shutting down PatterSync server', { signal });
  server.closeAllConnections?.();
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
