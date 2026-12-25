// [lib] Shared fetch wrapper and typed API error handling for PatterSync server communication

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

export async function apiPost<TData>(
  path: string,
  body: unknown,
): Promise<ApiResponseEnvelope<TData>> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(
      'Unable to reach the PatterSync server. Make sure the server is running.',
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
      !payload && response.status >= 500
        ? 'Backend server is unavailable on port 5000. Start it with "npm run dev" in server/.'
        : `Request failed with status ${response.status}.`;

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
