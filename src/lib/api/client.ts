import type { HttpMethod } from '@/types'
import { request as realRequest } from './request'

/** Default for every endpoint's `mock` parameter. */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK?.trim().toLowerCase() === 'true'

async function dispatch<T>(
  method: HttpMethod,
  path: string,
  body: unknown,
  mock: boolean,
  token?: string,
): Promise<T> {
  if (!mock) return realRequest<T>(method, path, body, token)

  const [pathname = '', search = ''] = path.split('?')
  const { mockRequest } = await import('./mock') // only fetched when something is mocked
  return mockRequest<T>(method, pathname, search, body)
}

/** Drops empty criteria so they never reach the server. */
function clean(criteria: object) {
  return Object.fromEntries(
    Object.entries(criteria).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  )
}

export const client = {
  get: <T>(path: string, mock = USE_MOCK) => dispatch<T>('GET', path, undefined, mock),

  post: <T>(path: string, body?: unknown, mock = USE_MOCK, token?: string) =>
    dispatch<T>('POST', path, body, mock, token),

  put: <T>(path: string, body?: unknown, mock = USE_MOCK) => dispatch<T>('PUT', path, body, mock),

  patch: <T>(path: string, body?: unknown, mock = USE_MOCK) =>
    dispatch<T>('PATCH', path, body, mock),

  delete: <T>(path: string, mock = USE_MOCK) => dispatch<T>('DELETE', path, undefined, mock),

  /** HTTP QUERY: safe, idempotent read, criteria travel in the JSON body. */
  query: <T>(path: string, criteria: object = {}, mock = USE_MOCK) =>
    dispatch<T>('QUERY', path, clean(criteria), mock),
}
