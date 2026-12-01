import type { Paged, PageQuery } from '@/types'
import { client, USE_MOCK } from './client'

export { ApiError, errorMessage } from './errors'

/** Page size used when a screen needs every row. */
const ALL = 500

export const api = {
  // ---- Auth ----
  // login: (email: string, password: string, mock = USE_MOCK) =>
  //   client.post<AuthResponse>('/login', { email, password }, mock),
  // register: (email: string, password: string, mock = USE_MOCK) =>
  //   client.post<{ email: string }>('/register', { email, password }, mock),
  // verifyTwoFactor: (method: 'mfa' | 'passkey', code?: string, mock = USE_MOCK) =>
  //   client.post<TwoFactorResponse>('/2fa/verify', { method, code }, mock),
  // ---- Logs ----
  // logs: {
  //   list: (params: PageQuery = {}, mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', params, mock),
  //   all: (mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', { take: ALL }, mock).then((p) => p.items),
  // },
}
