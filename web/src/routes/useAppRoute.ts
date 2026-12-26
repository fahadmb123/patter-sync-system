import { useCallback, useEffect, useState } from 'react';
import {
  ROUTE_DEFINITIONS,
  resolveAppRoute,
  type AppRoute,
  type RouteDefinition,
} from './routeConfig';

export interface NavigateOptions {
  replace?: boolean;
  scrollTop?: boolean;
}

function syncBrowserUrl(target: AppRoute, replace: boolean, preserveSearch: boolean): void {
  const nextUrl = preserveSearch ? `${target}${window.location.search}` : target;
  if (replace) {
    window.history.replaceState(null, '', nextUrl);
    return;
  }
  window.history.pushState(null, '', nextUrl);
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => resolveAppRoute(window.location.pathname).route);

  useEffect(() => {
    const initial = resolveAppRoute(window.location.pathname);
    if (initial.normalized) syncBrowserUrl(initial.route, true, true);

    const onPopState = () => {
      const next = resolveAppRoute(window.location.pathname);
      if (next.normalized) syncBrowserUrl(next.route, true, true);
      setRoute(next.route);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, options: NavigateOptions = {}) => {
    const { route: target } = resolveAppRoute(nextRoute);
    const { replace = false, scrollTop = true } = options;

    if (window.location.pathname !== target) {
      syncBrowserUrl(target, replace, target !== '/');
    }

    setRoute(target);
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const definition: RouteDefinition = ROUTE_DEFINITIONS[route];

  return { route, definition, navigate };
}
