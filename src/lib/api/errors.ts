export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/** Generic messages, used when the API gives no specific `detail`. */
export const HTTP_ERRORS: Record<number, string> = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You are not allowed to perform this action.',
  404: 'The requested resource was not found.',
  500: 'The server encountered an error. Please try again later.',
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'An unexpected error occurred.'
}
