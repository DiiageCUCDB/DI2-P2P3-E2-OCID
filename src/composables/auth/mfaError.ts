import { ApiError, errorMessage } from '@/lib/api'

/**
 * The API answers 401 for every 2mfa failure on purpose (wrong code, code already used,
 * temporary lock after 5 errors, expired mfaToken), so one message covers all of them.
 */
export function mfaErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401)
    return 'Invalid code, or too many attempts. Wait a few minutes. If it keeps failing, sign in again.'
  return errorMessage(error)
}
