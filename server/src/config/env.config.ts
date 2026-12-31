import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5175'),
  WEB_APP_URL: z.string().trim().min(1).default('http://localhost:5175'),
  PASSWORD_RESET_EXPIRES_MINUTES: z.coerce.number().int().min(1).max(60).default(15),
  EMAIL_VERIFICATION_EXPIRES_MINUTES: z.coerce.number().int().min(5).max(10080).default(1440),
  BREVO_API_KEY: z.string().trim().optional().default(''),
  BREVO_SENDER_EMAIL: z.string().trim().optional().default(''),
  BREVO_SENDER_NAME: z.string().trim().min(1).default('PatterSync'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(8).max(15).default(12),
  JWT_SECRET: z.string().trim().min(16).default('pattersync-dev-only-jwt-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().trim().min(16).default('pattersync-dev-only-refresh-secret-change-me'),
  JWT_ACCESS_EXPIRES_IN: z.string().trim().min(1).default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().trim().min(1).default('7d'),
  ACCESS_COOKIE_MAX_AGE_MS: z.coerce.number().int().positive().default(900000),
  REFRESH_COOKIE_MAX_AGE_MS: z.coerce.number().int().positive().default(604800000),
  TURSO_DATABASE_URL: z.string().trim().optional().default(''),
  TURSO_AUTH_TOKEN: z.string().trim().optional().default(''),
  LOCAL_DATABASE_URL: z.string().trim().min(1).default('file:./dev.db'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const envConfig = parsed.data;

if (
  envConfig.NODE_ENV === 'production' &&
  (envConfig.JWT_SECRET.includes('dev-only') || envConfig.JWT_REFRESH_SECRET.includes('dev-only'))
) {
  throw new Error('Strong JWT_SECRET and JWT_REFRESH_SECRET must be set in production.');
}

export interface LibSqlTargetConfig {
  url: string;
  authToken?: string;
  mode: 'turso' | 'local';
}

export function resolveLibSqlConfig(): LibSqlTargetConfig {
  if (!envConfig.TURSO_DATABASE_URL) return { url: envConfig.LOCAL_DATABASE_URL, mode: 'local' };

  if (envConfig.TURSO_DATABASE_URL.startsWith('libsql://') && !envConfig.TURSO_AUTH_TOKEN) {
    throw new Error('TURSO_AUTH_TOKEN is required when connecting to a remote libsql:// Turso database.');
  }

  return {
    url: envConfig.TURSO_DATABASE_URL,
    authToken: envConfig.TURSO_AUTH_TOKEN || undefined,
    mode: 'turso',
  };
}
