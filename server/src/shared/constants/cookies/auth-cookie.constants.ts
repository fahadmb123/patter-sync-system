import type { CookieOptions } from 'express';
import { envConfig } from '../../../config/env.config';

export const AUTH_COOKIE_NAME = 'pattersync_token';

export function buildAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: envConfig.NODE_ENV === 'production',
    path: '/',
    maxAge: envConfig.COOKIE_MAX_AGE_MS,
  };
}

export function buildClearAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: envConfig.NODE_ENV === 'production',
    path: '/',
  };
}
