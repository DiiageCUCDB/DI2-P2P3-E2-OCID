import type { LogEntry, Paged, PageQuery } from '@/types'
import { client, USE_MOCK } from './client'

export { ApiError, errorMessage } from './errors'

export const api = {
  // ---- Auth ----
  // login: (email: string, password: string, mock = USE_MOCK) =>
  //   client.post<AuthResponse>('/login', { email, password }, mock),
  // register: (email: string, password: string, mock = USE_MOCK) =>
  //   client.post<{ email: string }>('/register', { email, password }, mock),
  // verifyTwoFactor: (method: 'mfa' | 'passkey', code?: string, mock = USE_MOCK) =>
  //   client.post<TwoFactorResponse>('/2fa/verify', { method, code }, mock),
  logs: {
    list: (params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<LogEntry>>('/logs', params, mock),
    getById: (id: string, mock = USE_MOCK) =>
      client.get<LogEntry>(`/logs/${encodeURIComponent(id)}`, mock),
  },
}
