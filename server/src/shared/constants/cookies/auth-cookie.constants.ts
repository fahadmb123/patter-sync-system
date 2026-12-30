import type { CookieOptions } from 'express';
import { envConfig } from '../../../config/env.config';
import { API_ROUTE_PREFIXES } from '../routes/api.routes';

export const AUTH_ACCESS_COOKIE_NAME = 'pattersync_access_token';
export const AUTH_REFRESH_COOKIE_NAME = 'pattersync_refresh_token';

function buildBaseCookieOptions(path: string): CookieOptions {
  const isProduction = envConfig.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path,
  };
}

export function buildAccessCookieOptions(): CookieOptions {
  return { ...buildBaseCookieOptions('/'), maxAge: envConfig.ACCESS_COOKIE_MAX_AGE_MS };
}

export function buildRefreshCookieOptions(): CookieOptions {
  return { ...buildBaseCookieOptions(API_ROUTE_PREFIXES.AUTH), maxAge: envConfig.REFRESH_COOKIE_MAX_AGE_MS };
}

export function buildClearAccessCookieOptions(): CookieOptions { return buildBaseCookieOptions('/'); }

export function buildClearRefreshCookieOptions(): CookieOptions { return buildBaseCookieOptions(API_ROUTE_PREFIXES.AUTH); }
