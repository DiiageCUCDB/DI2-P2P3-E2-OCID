import type { HttpMethod } from '@/types'
import { ApiError, HTTP_ERRORS } from './errors'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5042'

export async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(`Unable to reach the API (${API_URL}). Is the backend running?`, 0)
  }

  const text = await response.text()
  let data: unknown
  try {
    data = text ? JSON.parse(text) : undefined
  } catch {
    // Non-JSON body (e.g. a server crash page): keep the HTTP status as the message.
    if (!response.ok) throw new ApiError(`HTTP ${response.status}`, response.status)
    throw new ApiError('The API returned an unreadable response.', response.status)
  }

  if (!response.ok) {
    const problem = data as { detail?: string; title?: string } | undefined
    throw new ApiError(
      problem?.detail ??
        HTTP_ERRORS[response.status] ??
        problem?.title ??
        `HTTP ${response.status}`,
      response.status,
    )
  }
  return data as T
}
