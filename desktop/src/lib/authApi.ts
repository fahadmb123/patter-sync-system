// [lib] Desktop auth exchange, refresh, and logout HTTP client with in-memory access token state

const API_BASE_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (window.location.protocol === 'file:' ? 'http://localhost:5000' : '')
).replace(/\/+$/, '');

let inMemoryAccessToken: string | null = null;
const HEALTH_REQUEST_TIMEOUT_MS = 10_000;

export async function pingHealthEndpoint(signal?: AbortSignal): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }

  const controller = new AbortController();
  const handleCallerAbort = () => controller.abort();
  signal?.addEventListener('abort', handleCallerAbort, { once: true });
  const timeoutId = window.setTimeout(() => controller.abort(), HEALTH_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', handleCallerAbort);
  }
}

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export interface DesktopAuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isEmailVerified: boolean;
  createdAt: string;
}

export interface RefreshSessionSuccess {
  ok: true;
  accessToken: string;
  refreshToken: string;
  user?: DesktopAuthUser;
}

export interface RefreshSessionFailure {
  ok: false;
  unauthorized: boolean;
}

export type RefreshSessionResult = RefreshSessionSuccess | RefreshSessionFailure;

export type ExchangeCodeResult =
  | { ok: true; accessToken: string; refreshToken: string; user: DesktopAuthUser }
  | { ok: false; message: string };

export type PollDesktopAuthResult =
  | { status: 'pending' }
  | { status: 'authorized'; accessToken: string; refreshToken: string; user: DesktopAuthUser }
  | { status: 'error'; message: string };

interface TokenResponseBody {
  message?: unknown;
  data?: {
    status?: unknown;
    accessToken?: unknown;
    refreshToken?: unknown;
    user?: DesktopAuthUser;
  };
}

let inFlightRefreshPromise: Promise<RefreshSessionResult> | null = null;
let inFlightRefreshToken: string | null = null;

export async function refreshDesktopSession(
  refreshToken: string,
): Promise<RefreshSessionResult> {
  const normalizedToken = refreshToken.trim();
  if (!normalizedToken) {
    return { ok: false, unauthorized: true };
  }

  if (inFlightRefreshPromise && inFlightRefreshToken === normalizedToken) {
    return inFlightRefreshPromise;
  }

  inFlightRefreshToken = normalizedToken;
  inFlightRefreshPromise = (async (): Promise<RefreshSessionResult> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-client-type': 'desktop',
        },
        body: JSON.stringify({ refreshToken: normalizedToken }),
      });

      if (!response.ok) {
        return {
          ok: false,
          unauthorized: response.status === 401 || response.status === 403,
        };
      }

      const payload = (await response.json()) as TokenResponseBody;
      const accessToken = payload?.data?.accessToken;
      const nextRefreshToken = payload?.data?.refreshToken;

      if (typeof accessToken !== 'string' || typeof nextRefreshToken !== 'string') {
        return { ok: false, unauthorized: false };
      }

      return {
        ok: true,
        accessToken,
        refreshToken: nextRefreshToken,
        user: payload?.data?.user,
      };
    } catch {
      return { ok: false, unauthorized: false };
    }
  })().finally(() => {
    inFlightRefreshPromise = null;
    inFlightRefreshToken = null;
  });

  return inFlightRefreshPromise;
}

export async function exchangeDesktopAuthCode(
  code: string,
  codeVerifier?: string,
): Promise<ExchangeCodeResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/desktop-exchange`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-client-type': 'desktop',
      },
      body: JSON.stringify({ code, ...(codeVerifier ? { codeVerifier } : {}) }),
    });

    const payload = (await response.json().catch(() => null)) as TokenResponseBody | null;

    if (!response.ok) {
      const errorMessage =
        typeof payload?.message === 'string'
          ? payload.message
          : 'Unable to complete desktop sign-in. Please try again.';
      return { ok: false, message: errorMessage };
    }

    const accessToken = payload?.data?.accessToken;
    const refreshToken = payload?.data?.refreshToken;
    const user = payload?.data?.user;

    if (typeof accessToken !== 'string' || typeof refreshToken !== 'string' || !user) {
      return {
        ok: false,
        message: 'Unexpected response while authorizing PatterSync Desktop.',
      };
    }

    return { ok: true, accessToken, refreshToken, user };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach PatterSync server. Make sure the backend is running.',
    };
  }
}

export async function pollDesktopAuthSession(
  state: string,
  codeVerifier: string,
): Promise<PollDesktopAuthResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/desktop-exchange`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-client-type': 'desktop',
      },
      body: JSON.stringify({ state, codeVerifier }),
    });

    const payload = (await response.json().catch(() => null)) as TokenResponseBody | null;

    if (response.status === 202 || payload?.data?.status === 'PENDING') {
      return { status: 'pending' };
    }

    if (!response.ok) {
      const message =
        typeof payload?.message === 'string'
          ? payload.message
          : 'Browser sign-in session expired. Please try again.';
      return { status: 'error', message };
    }

    const accessToken = payload?.data?.accessToken;
    const refreshToken = payload?.data?.refreshToken;
    const user = payload?.data?.user;

    if (typeof accessToken !== 'string' || typeof refreshToken !== 'string' || !user) {
      return { status: 'pending' };
    }

    return { status: 'authorized', accessToken, refreshToken, user };
  } catch {
    return { status: 'pending' };
  }
}

export async function logoutDesktopSession(refreshToken: string | null): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-client-type': 'desktop',
      },
      body: refreshToken ? JSON.stringify({ refreshToken }) : undefined,
    });
  } catch {
    // Proceed with local token removal even when offline
  }
}
