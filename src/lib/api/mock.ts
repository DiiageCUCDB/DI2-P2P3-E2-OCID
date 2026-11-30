import type { HttpMethod } from '@/types'
import { ApiError } from './errors'

const MOCK_DELAY = Number(import.meta.env.VITE_MOCK_DELAY ?? 300)

/**
 * Matches "METHOD /users/:id" (or "/users/:id") against a request.
 * Returns the extracted params, or null when it does not match.
 */
export function matchRoute(
  pattern: string,
  method: string,
  pathname: string,
): Record<string, string> | null {
  const space = pattern.indexOf(' ')
  const patternMethod = space === -1 ? undefined : pattern.slice(0, space).toUpperCase()
  const patternPath = space === -1 ? pattern : pattern.slice(space + 1).trim()
  if (patternMethod && patternMethod !== method) return null

  const patternParts = patternPath.split('/')
  const pathParts = pathname.split('/')
  if (patternParts.length !== pathParts.length) return null

  const params: Record<string, string> = {}
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i]!
    const actual = pathParts[i]!
    if (expected.startsWith(':')) params[expected.slice(1)] = decodeURIComponent(actual)
    else if (expected !== actual) return null
  }
  return params
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function mockRequest<T>(
  method: HttpMethod,
  pathname: string,
  search: string,
  body?: unknown,
): Promise<T> {
  const { mockRoutes } = await import('@/lib/mocks')

  for (const [pattern, handler] of Object.entries(mockRoutes)) {
    const params = matchRoute(pattern, method, pathname)
    if (!params) continue
    if (import.meta.env.DEV) console.debug(`[mock] ${method} ${pathname}`)
    await sleep(MOCK_DELAY)
    const result = await handler({ params, query: new URLSearchParams(search), body })
    return structuredClone(result) as T // never hand out the mock store itself
  }
  throw new ApiError(`No mock handler for ${method} ${pathname}`, 501)
}
