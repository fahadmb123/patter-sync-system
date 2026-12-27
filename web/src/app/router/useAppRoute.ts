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

export type ClientHandoffSource = 'desktop' | 'mobile';

export interface DesktopHandoffQuery {
  active: boolean;
  source?: ClientHandoffSource;
  state?: string;
  codeChallenge?: string;
}

function readDesktopHandoffQuery(): DesktopHandoffQuery {
  const params = new URLSearchParams(window.location.search);
  const source = params.get('source');
  if (source !== 'desktop' && source !== 'mobile') {
    return { active: false };
  }

  return {
    active: true,
    source,
    state: params.get('state')?.trim() || undefined,
    codeChallenge: params.get('challenge')?.trim() || undefined,
  };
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
  const [desktopHandoff, setDesktopHandoff] = useState<DesktopHandoffQuery>(() =>
    readDesktopHandoffQuery(),
  );

  useEffect(() => {
    const initial = resolveAppRoute(window.location.pathname);
    if (initial.normalized) syncBrowserUrl(initial.route, true, true);

    const onPopState = () => {
      const next = resolveAppRoute(window.location.pathname);
      if (next.normalized) syncBrowserUrl(next.route, true, true);
      setRoute(next.route);
      setDesktopHandoff(readDesktopHandoffQuery());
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
    setDesktopHandoff(target === '/' ? { active: false } : readDesktopHandoffQuery());
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const definition: RouteDefinition = ROUTE_DEFINITIONS[route];

  return {
    route,
    definition,
    isDesktopHandoff: desktopHandoff.active,
    desktopHandoff,
    navigate,
  };
}
