// [lib] Shared fetch wrapper (with HttpOnly cookie credentials) and typed API errors

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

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
): Promise<ApiResponseEnvelope<TData>> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiRequestError(
      'Unable to connect right now. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  let payload: ApiResponseEnvelope<TData> | ApiErrorEnvelope | null = null;
  try {
    payload = (await response.json()) as ApiResponseEnvelope<TData> | ApiErrorEnvelope;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || payload.success !== true) {
    const errPayload = (payload ?? {}) as ApiErrorEnvelope;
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
