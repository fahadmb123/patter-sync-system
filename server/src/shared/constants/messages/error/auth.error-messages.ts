export const AUTH_ERROR_MESSAGES = {
  EMAIL_ALREADY_EXISTS: 'An account with this email address already exists.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  UNAUTHORIZED: 'Authentication required. Please sign in.',
  INVALID_OR_EXPIRED_TOKEN: 'Your session has expired. Please sign in again.',
  REFRESH_TOKEN_REQUIRED: 'Refresh token is missing or invalid. Please sign in again.',
  REFRESH_TOKEN_REUSED: 'Session security alert: refresh token reuse detected. Please sign in again.',
  INVALID_DESKTOP_CODE: 'Desktop sign-in link has expired or already been used. Please try again.',
  USER_NOT_FOUND: 'No account found with the provided email address.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  FULL_NAME_REQUIRED: 'Full name must be at least 2 characters.',
  INVALID_EMAIL: 'A valid email address is required.',
  WEAK_PASSWORD: 'Password must be at least 6 characters long.',
  PASSWORD_TOO_LONG: 'Password cannot exceed 128 characters.',
  FULL_NAME_TOO_LONG: 'Full name cannot exceed 80 characters.',
  VALIDATION_FAILED: 'Validation failed.',
  DATABASE_UNAVAILABLE: 'Unable to complete authentication request due to a storage error.',
  FORGOT_PASSWORD_NOT_IMPLEMENTED: 'Forgot-password flow has not been implemented in this milestone.',
  VERIFY_EMAIL_NOT_IMPLEMENTED: 'Email verification flow has not been implemented in this milestone.',
  RESET_PASSWORD_NOT_IMPLEMENTED: 'Reset-password flow has not been implemented in this milestone.',
  FEATURE_NOT_IMPLEMENTED: 'Requested feature has not been implemented in this milestone.',
  ROUTE_NOT_FOUND: 'Requested route was not found.',
  UNEXPECTED_SERVER_ERROR: 'An unexpected server error occurred.',
} as const;

export const AUTH_FIELDS = {
  EMAIL: 'email',
  PASSWORD: 'password',
} as const;

export const AUTH_VALIDATION_RULES = {
  MIN_FULL_NAME_LENGTH: 2,
  MAX_FULL_NAME_LENGTH: 80,
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 128,
  MIN_DESKTOP_CODE_LENGTH: 16,
  DESKTOP_CODE_TTL_MS: 120_000,
} as const;

export const AUTH_LOG_MESSAGES = {
  SIGN_UP_REQUESTED: 'Auth sign-up requested',
  SIGN_UP_DUPLICATE_EMAIL: 'Auth sign-up rejected: duplicate email',
  SIGN_UP_COMPLETED: 'Auth sign-up completed',
  SIGN_IN_REQUESTED: 'Auth sign-in requested',
  SIGN_IN_FAILED: 'Auth sign-in rejected: invalid credentials',
  SIGN_IN_COMPLETED: 'Auth sign-in completed',
  REFRESH_COMPLETED: 'Auth token refresh completed',
  REFRESH_REUSE_DETECTED: 'Auth refresh token reuse detected; revoking all user sessions',
  DESKTOP_CODE_CREATED: 'Desktop handoff code created',
  DESKTOP_CODE_EXCHANGED: 'Desktop handoff code exchanged',
  DESKTOP_CODE_REJECTED: 'Desktop handoff code rejected',
  LOGOUT_COMPLETED: 'Auth logout completed',
} as const;
