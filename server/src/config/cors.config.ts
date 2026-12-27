import type { CorsOptions } from 'cors';
import { REQUIRED_CORS_ORIGINS } from '../shared/constants/socket-events.constants';
import { envConfig } from './env.config';

export function resolveAllowedCorsOrigins(): string[] {
  const configured = envConfig.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean);
  return Array.from(new Set([...configured, ...REQUIRED_CORS_ORIGINS]));
}

export function createCorsOptions(): CorsOptions {
  return {
    origin: resolveAllowedCorsOrigins(),
    credentials: true,
  };
}
