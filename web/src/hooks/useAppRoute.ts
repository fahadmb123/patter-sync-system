// [hooks] Lightweight browser history router mapping URL paths to landing and auth pages

import { useCallback, useEffect, useState } from 'react';
import type { AuthView } from '../components/auth';

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/forgot-password'
  | '/verify-email'
  | '/reset-password';

const AUTH_ROUTE_TO_VIEW: Record<Exclude<AppRoute, '/'>, AuthView> = {
  '/login': 'signin',
  '/signup': 'signup',
  '/forgot-password': 'forgot-password',
  '/verify-email': 'verify-email',
  '/reset-password': 'reset-password',
};

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/signin') return '/login';
  if (clean === '/register') return '/signup';
  if (clean in AUTH_ROUTE_TO_VIEW) return clean as AppRoute;
  return '/';
}

/**
 * Synchronizes active route state with `window.location.pathname` and browser history.
 */
export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname),
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const target = normalizePath(nextRoute);
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const authView = route === '/' ? null : AUTH_ROUTE_TO_VIEW[route];

  return { route, authView, navigate };
}
