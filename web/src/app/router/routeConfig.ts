import type { AuthView } from '../../features/auth';

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/forgot-password'
  | '/verify-email'
  | '/reset-password';

export type RouteAccess = 'public' | 'guest-only' | 'protected';

export type RecoveryPrerequisite = 'email' | 'otp';

export interface RouteDefinition {
  path: AppRoute;
  access: RouteAccess;
  authView: AuthView | null;
  redirectAuthenticatedTo?: AppRoute;
  redirectUnauthenticatedTo?: AppRoute;
  recoveryPrerequisite?: RecoveryPrerequisite;
}

export const ROUTE_DEFINITIONS: Record<AppRoute, RouteDefinition> = {
  '/': {
    path: '/',
    access: 'public',
    authView: null,
  },
  '/login': {
    path: '/login',
    access: 'guest-only',
    authView: 'signin',
    redirectAuthenticatedTo: '/',
  },
  '/signup': {
    path: '/signup',
    access: 'guest-only',
    authView: 'signup',
    redirectAuthenticatedTo: '/',
  },
  '/forgot-password': {
    path: '/forgot-password',
    access: 'guest-only',
    authView: 'forgot-password',
    redirectAuthenticatedTo: '/',
  },
  '/verify-email': {
    path: '/verify-email',
    access: 'guest-only',
    authView: 'verify-email',
    redirectAuthenticatedTo: '/',
    recoveryPrerequisite: 'email',
  },
  '/reset-password': {
    path: '/reset-password',
    access: 'guest-only',
    authView: 'reset-password',
    redirectAuthenticatedTo: '/',
    recoveryPrerequisite: 'otp',
  },
};

const ROUTE_ALIASES: Record<string, AppRoute> = {
  '/signin': '/login',
  '/register': '/signup',
};

export interface ResolvedRoute {
  route: AppRoute;
  normalized: boolean;
}

export function resolveAppRoute(pathname: string): ResolvedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean in ROUTE_ALIASES) {
    return { route: ROUTE_ALIASES[clean], normalized: true };
  }

  if (clean in ROUTE_DEFINITIONS) {
    return {
      route: clean as AppRoute,
      normalized: clean !== pathname && pathname !== '/',
    };
  }

  return { route: '/', normalized: true };
}
