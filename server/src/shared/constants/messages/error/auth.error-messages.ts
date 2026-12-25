export const AUTH_ERROR_MESSAGES = {
  EMAIL_ALREADY_EXISTS: 'An account with this email address already exists.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  USER_NOT_FOUND: 'No account found with the provided email address.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  FULL_NAME_REQUIRED: 'Full name must be at least 2 characters.',
  FULL_NAME_TOO_LONG: 'Full name cannot exceed 80 characters.',
  INVALID_EMAIL: 'A valid email address is required.',
  WEAK_PASSWORD: 'Password must be at least 6 characters long.',
  PASSWORD_TOO_LONG: 'Password cannot exceed 128 characters.',
  VALIDATION_FAILED: 'Validation failed.',
  ROUTE_NOT_FOUND: 'Requested route was not found.',
  DATABASE_UNAVAILABLE: 'Unable to complete authentication request due to a storage error.',
  SIGN_IN_NOT_IMPLEMENTED: 'Sign-in flow has not been implemented in this milestone.',
  FORGOT_PASSWORD_NOT_IMPLEMENTED:
    'Forgot-password flow has not been implemented in this milestone.',
  VERIFY_EMAIL_NOT_IMPLEMENTED:
    'Email verification flow has not been implemented in this milestone.',
  RESET_PASSWORD_NOT_IMPLEMENTED:
    'Reset-password flow has not been implemented in this milestone.',
  FEATURE_NOT_IMPLEMENTED:
    'Requested feature has not been implemented in this milestone.',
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
} as const;

export const AUTH_LOG_MESSAGES = {
  SIGN_UP_REQUESTED: 'Auth sign-up requested',
  SIGN_UP_DUPLICATE_EMAIL: 'Auth sign-up rejected: duplicate email',
  SIGN_UP_COMPLETED: 'Auth sign-up completed',
} as const;
