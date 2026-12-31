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
  preserveSearch?: boolean;
}

export type ClientHandoffSource = 'desktop' | 'mobile';

export interface DesktopHandoffQuery {
  active: boolean;
  source?: ClientHandoffSource;
  state?: string;
  codeChallenge?: string;
  redirectUri?: string;
}

const HANDOFF_STORAGE_KEY = 'pattersync.web.authHandoff';
const CANONICAL_REDIRECT_URI = 'pattersync://auth/callback';

function parseValidRedirectUri(raw: string | null | undefined): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol.toLowerCase() === 'pattersync:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

function readStoredHandoff(): DesktopHandoffQuery | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DesktopHandoffQuery> | null;
    if (!parsed || (parsed.source !== 'desktop' && parsed.source !== 'mobile')) {
      return null;
    }
    return {
      active: true,
      source: parsed.source,
      state: typeof parsed.state === 'string' && parsed.state.trim() ? parsed.state.trim() : undefined,
      codeChallenge:
        typeof parsed.codeChallenge === 'string' && parsed.codeChallenge.trim()
          ? parsed.codeChallenge.trim()
          : undefined,
      redirectUri: parseValidRedirectUri(parsed.redirectUri),
    };
  } catch {
    return null;
  }
}

function writeStoredHandoff(handoff: DesktopHandoffQuery): void {
  try {
    if (!handoff.active || !handoff.source) {
      sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
      return;
    }
    sessionStorage.setItem(
      HANDOFF_STORAGE_KEY,
      JSON.stringify({
        source: handoff.source,
        state: handoff.state,
        codeChallenge: handoff.codeChallenge,
        redirectUri: handoff.redirectUri,
      }),
    );
  } catch {
    // Ignore restricted sessionStorage errors
  }
}

export function clearStoredHandoff(): void {
  try {
    sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
  } catch {
    // Ignore restricted sessionStorage errors
  }
}

function readDesktopHandoffQuery(currentPath: AppRoute): DesktopHandoffQuery {
  const params = new URLSearchParams(window.location.search);
  const rawSource = (params.get('source') ?? params.get('platform'))?.trim().toLowerCase();
  if (rawSource === 'desktop' || rawSource === 'mobile') {
    const parsed: DesktopHandoffQuery = {
      active: true,
      source: rawSource,
      state: params.get('state')?.trim() || undefined,
      codeChallenge:
        (params.get('challenge') ?? params.get('code_challenge'))?.trim() || undefined,
      redirectUri: parseValidRedirectUri(params.get('redirect_uri')) ?? CANONICAL_REDIRECT_URI,
    };
    writeStoredHandoff(parsed);
    return parsed;
  }

  if (currentPath !== '/') {
    const stored = readStoredHandoff();
    if (stored) return stored;
  }

  return { active: false };
}

function buildHandoffSearchString(handoff: DesktopHandoffQuery): string {
  if (!handoff.active || !handoff.source) return '';
  const params = new URLSearchParams({ source: handoff.source });
  if (handoff.state) params.set('state', handoff.state);
  if (handoff.codeChallenge) params.set('challenge', handoff.codeChallenge);
  if (handoff.redirectUri) params.set('redirect_uri', handoff.redirectUri);
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

function readTokenQuery(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('token')?.trim() ?? '';
}

function isTokenRoute(route: AppRoute): boolean {
  return route === '/reset-password' || route === '/verify-email';
}

function syncBrowserUrl(
  target: AppRoute,
  replace: boolean,
  preserveSearch: boolean,
  handoff?: DesktopHandoffQuery,
): void {
  let search = '';
  if (preserveSearch) {
    search = window.location.search || (handoff ? buildHandoffSearchString(handoff) : '');
  }
  const nextUrl = `${target}${search}`;
  if (replace) {
    window.history.replaceState(null, '', nextUrl);
    return;
  }
  window.history.pushState(null, '', nextUrl);
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => resolveAppRoute(window.location.pathname).route);
  const [desktopHandoff, setDesktopHandoff] = useState<DesktopHandoffQuery>(() =>
    readDesktopHandoffQuery(resolveAppRoute(window.location.pathname).route),
  );
  const [actionToken, setActionToken] = useState<string>(() => readTokenQuery());

  useEffect(() => {
    const initial = resolveAppRoute(window.location.pathname);
    if (initial.normalized) {
      syncBrowserUrl(initial.route, true, true, readDesktopHandoffQuery(initial.route));
    }

    const onPopState = () => {
      const next = resolveAppRoute(window.location.pathname);
      const nextHandoff = readDesktopHandoffQuery(next.route);
      if (next.normalized) syncBrowserUrl(next.route, true, true, nextHandoff);
      setRoute(next.route);
      setDesktopHandoff(nextHandoff);
      setActionToken(isTokenRoute(next.route) ? readTokenQuery() : '');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, options: NavigateOptions = {}) => {
    const { route: target } = resolveAppRoute(nextRoute);
    const { replace = false, scrollTop = true, preserveSearch } = options;

    if (target === '/') {
      clearStoredHandoff();
      if (window.location.pathname !== '/' || window.location.search) {
        syncBrowserUrl('/', replace, false);
      }
      setRoute('/');
      setDesktopHandoff({ active: false });
      setActionToken('');
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const currentHandoff = readDesktopHandoffQuery(target);
    const keepQuery = preserveSearch ?? currentHandoff.active;

    if (window.location.pathname !== target || (!keepQuery && window.location.search)) {
      syncBrowserUrl(target, replace, keepQuery, currentHandoff);
    }

    setRoute(target);
    setDesktopHandoff(currentHandoff);
    setActionToken(isTokenRoute(target) ? readTokenQuery() : '');
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const definition: RouteDefinition = ROUTE_DEFINITIONS[route];

  return {
    route,
    definition,
    isDesktopHandoff: desktopHandoff.active,
    desktopHandoff,
    actionToken,
    navigate,
  };
}
