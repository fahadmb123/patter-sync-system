import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5175'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(8).max(15).default(12),
  TURSO_DATABASE_URL: z.string().trim().optional().default(''),
  TURSO_AUTH_TOKEN: z.string().trim().optional().default(''),
  LOCAL_DATABASE_URL: z.string().trim().min(1).default('file:./dev.db'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const envConfig = parsed.data;

export interface LibSqlTargetConfig {
  url: string;
  authToken?: string;
  mode: 'turso' | 'local';
}

export function resolveLibSqlConfig(): LibSqlTargetConfig {
  if (envConfig.TURSO_DATABASE_URL.length > 0) {
    if (
      envConfig.TURSO_DATABASE_URL.startsWith('libsql://') &&
      envConfig.TURSO_AUTH_TOKEN.length === 0
    ) {
      throw new Error(
        'TURSO_AUTH_TOKEN is required when connecting to a remote libsql:// Turso database.',
      );
    }

    return {
      url: envConfig.TURSO_DATABASE_URL,
      authToken: envConfig.TURSO_AUTH_TOKEN || undefined,
      mode: 'turso',
    };
  }

  return {
    url: envConfig.LOCAL_DATABASE_URL,
    mode: 'local',
  };
}
