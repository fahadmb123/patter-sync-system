// [lib] Desktop session refresh HTTP client and in-memory access token state

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  (window.location.protocol === 'file:' ? 'http://localhost:5000' : '')
).replace(/\/+$/, '');

let inMemoryAccessToken: string | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export interface RefreshSessionSuccess {
  ok: true;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshSessionFailure {
  ok: false;
  unauthorized: boolean;
}

export type RefreshSessionResult = RefreshSessionSuccess | RefreshSessionFailure;

interface RefreshResponseBody {
  data?: {
    accessToken?: unknown;
    refreshToken?: unknown;
  };
}

export async function refreshDesktopSession(
  refreshToken: string,
): Promise<RefreshSessionResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-client-type': 'desktop',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return { ok: false, unauthorized: response.status === 401 };
    }

    const payload = (await response.json()) as RefreshResponseBody;
    const accessToken = payload?.data?.accessToken;
    const nextRefreshToken = payload?.data?.refreshToken;

    if (typeof accessToken !== 'string' || typeof nextRefreshToken !== 'string') {
      return { ok: false, unauthorized: false };
    }

    return {
      ok: true,
      accessToken,
      refreshToken: nextRefreshToken,
    };
  } catch {
    return { ok: false, unauthorized: false };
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
