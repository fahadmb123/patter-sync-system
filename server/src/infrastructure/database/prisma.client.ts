import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '@prisma/client';
import { resolveLibSqlConfig } from '../../config/env.config';
import { appLogger } from '../logging/winston.logger';

function createPrismaClient(): PrismaClient {
  const target = resolveLibSqlConfig();
  const adapter = new PrismaLibSql({
    url: target.url,
    authToken: target.authToken,
  });

  appLogger.info('Initialized Prisma LibSQL client', {
    mode: target.mode,
    target: target.mode === 'turso' ? 'turso-remote' : target.url,
  });

  return new PrismaClient({ adapter });
}

export const prismaClient = createPrismaClient();

export async function disconnectPrisma(): Promise<void> {
  await prismaClient.$disconnect();
}
