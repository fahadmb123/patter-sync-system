// [lib] Shared helper mapping API fieldErrors and error details onto React Hook Form fields

import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiRequestError } from './apiClient';

/**
 * Applies field-specific API errors to matching RHF fields and returns a banner fallback otherwise.
 */
export function resolveApiFormError<TValues extends FieldValues>(
  error: unknown,
  allowedFields: ReadonlySet<keyof TValues>,
  setError: UseFormSetError<TValues>,
  defaultMessage: string,
): string | null {
  if (!(error instanceof ApiRequestError)) {
    return error instanceof Error ? error.message : defaultMessage;
  }

  let mappedToField = false;

  if (error.fieldErrors) {
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      if (allowedFields.has(field as keyof TValues) && messages.length > 0) {
        setError(field as Path<TValues>, { type: 'server', message: messages[0] });
        mappedToField = true;
      }
    }
  }

  const detailField = error.details?.field;
  if (typeof detailField === 'string' && allowedFields.has(detailField as keyof TValues)) {
    setError(detailField as Path<TValues>, { type: 'server', message: error.message });
    mappedToField = true;
  }

  return mappedToField ? null : error.message;
}
