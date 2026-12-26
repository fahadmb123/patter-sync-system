import 'reflect-metadata';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';
import { resolveLibSqlConfig } from '../../../config/env.config';
import { appLogger } from '../../logging/pino.logger';

async function applyMigrationsToTurso(): Promise<void> {
  const target = resolveLibSqlConfig();
  if (target.mode !== 'turso') {
    throw new Error(
      'TURSO_DATABASE_URL must be configured in server/.env before running db:push:turso.',
    );
  }

  const client = createClient({
    url: target.url,
    authToken: target.authToken,
  });

  try {
    await client.execute(
      `CREATE TABLE IF NOT EXISTS "_applied_migrations" (
        "name" TEXT NOT NULL PRIMARY KEY,
        "applied_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );`,
    );

    const migrationsRoot = __dirname;
    const entries = readdirSync(migrationsRoot)
      .filter((entry) => statSync(path.join(migrationsRoot, entry)).isDirectory())
      .sort();

    for (const migrationDir of entries) {
      const existing = await client.execute({
        sql: 'SELECT "name" FROM "_applied_migrations" WHERE "name" = ? LIMIT 1',
        args: [migrationDir],
      });

      if (existing.rows.length > 0) {
        appLogger.info('Skipping already applied Turso migration', { migrationDir });
        continue;
      }

      const sqlFile = path.join(migrationsRoot, migrationDir, 'migration.sql');
      const sql = readFileSync(sqlFile, 'utf8');
      const statements = sql
        .split(/;\s*(?:\r?\n|$)/)
        .map((statement) => statement.trim())
        .filter((statement) => statement.length > 0);
      for (const statement of statements) {
        await client.execute(statement);
      }
      await client.execute({
        sql: 'INSERT INTO "_applied_migrations" ("name") VALUES (?)',
        args: [migrationDir],
      });

      appLogger.info('Applied migration to Turso', { migrationDir });
    }
  } finally {
    client.close();
  }
}

applyMigrationsToTurso().catch((error) => {
  appLogger.error('Failed applying Prisma migrations to Turso', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
