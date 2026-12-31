const API_BASE_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  ''
).replace(/\/+$/, '');
const AUTH_REFRESH_PATH = '/api/auth/refresh';
const REFRESH_BYPASS_PATHS = new Set<string>([
  '/api/auth/signin',
  '/api/auth/signup',
  '/api/auth/verify-email',
  '/api/auth/resend-verification',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  AUTH_REFRESH_PATH,
  '/api/auth/logout',
]);

let activeRefreshPromise: Promise<boolean> | null = null;
let unauthorizedHandler: (() => void) | null = null;
let webAccessToken: string | null = null;

export function setWebAccessToken(token: string | null): void {
  webAccessToken = token?.trim() || null;
}

export function registerUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

async function tryRefreshSession(): Promise<boolean> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}${AUTH_REFRESH_PATH}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        webAccessToken = null;
      }
      return response.ok;
    } catch {
      return false;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

export type ApiResponseEnvelope<TData> = {
  statusCode: number;
  success: true;
  message: string;
  data: TData;
};

type ApiErrorEnvelope = {
  statusCode?: number;
  success?: false;
  code?: string;
  message?: string;
  details?: Record<string, unknown>;
  errors?: Record<string, string[]>;
};

export class ApiRequestError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number,
    code = 'API_ERROR',
    details?: Record<string, unknown>,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<TData>(
  method: 'GET' | 'POST',
  path: string,
  body?: unknown,
  hasRetried = false,
): Promise<ApiResponseEnvelope<TData>> {
  let response: Response;

  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (webAccessToken && !REFRESH_BYPASS_PATHS.has(path)) {
    headers.Authorization = `Bearer ${webAccessToken}`;
  }

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiRequestError(
      'Unable to connect right now. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  if (response.status === 401 && !hasRetried && !REFRESH_BYPASS_PATHS.has(path)) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return requestJson<TData>(method, path, body, true);
    }
    webAccessToken = null;
    unauthorizedHandler?.();
  }

  let payload: ApiResponseEnvelope<TData> | ApiErrorEnvelope | null = null;
  try {
    payload = (await response.json()) as ApiResponseEnvelope<TData> | ApiErrorEnvelope;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || payload.success !== true) {
    if (!payload) {
      throw new ApiRequestError(
        'Our service is temporarily unavailable. Please try again shortly.',
        response.status >= 500 ? response.status : 503,
        'SERVICE_UNAVAILABLE',
      );
    }

    const errPayload = payload as ApiErrorEnvelope;
    const fallbackMessage =
      response.status >= 500
        ? 'Our service is temporarily unavailable. Please try again shortly.'
        : 'Unable to process your request. Please check your details and try again.';

    throw new ApiRequestError(
      errPayload.message || fallbackMessage,
      errPayload.statusCode ?? response.status,
      errPayload.code ?? 'API_ERROR',
      errPayload.details,
      errPayload.errors,
    );
  }

  return payload;
}

export function apiGet<TData>(path: string): Promise<ApiResponseEnvelope<TData>> {
  return requestJson<TData>('GET', path);
}

export function apiPost<TData>(
  path: string,
  body?: unknown,
): Promise<ApiResponseEnvelope<TData>> {
  return requestJson<TData>('POST', path, body);
}
