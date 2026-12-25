export const AUTH_ERROR_MESSAGES = {
  EMAIL_ALREADY_EXISTS: 'An account with this email address already exists.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  USER_NOT_FOUND: 'No account found with the provided email address.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  FULL_NAME_REQUIRED: 'Full name must be at least 2 characters.',
  INVALID_EMAIL: 'A valid email address is required.',
  WEAK_PASSWORD: 'Password must be at least 6 characters long.',
  DATABASE_UNAVAILABLE: 'Unable to complete authentication request due to a storage error.',
} as const;
