import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '@prisma/client';
import type { ILogger } from '../../application/interfaces/services/logger.interface';
import { resolveLibSqlConfig } from '../../config/env.config';

export function createPrismaClient(logger: ILogger): PrismaClient {
  const target = resolveLibSqlConfig();
  const adapter = new PrismaLibSql({
    url: target.url,
    authToken: target.authToken,
  });

  logger.info('Initialized Prisma LibSQL client', {
    mode: target.mode,
    target: target.mode === 'turso' ? 'turso-remote' : target.url,
  });

  return new PrismaClient({ adapter });
}

export async function disconnectPrisma(client: PrismaClient): Promise<void> {
  await client.$disconnect();
}
