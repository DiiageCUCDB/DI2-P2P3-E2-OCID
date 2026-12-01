import type { Paged, PageQuery, Role, SaveRoleRequest } from '@/types'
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
  // ---- Roles ----
  roles: {
    /** QUERY /api/roles: filter (`q`) and page (`skip` / `take`) the roles. */
    list: (params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<Role>>('/api/roles', params, mock),
    all: (mock = USE_MOCK) =>
      client.query<Paged<Role>>('/api/roles', { take: ALL }, mock).then((p) => p.items),
    get: (id: string, mock = USE_MOCK) => client.get<Role>(`/api/roles/${id}`, mock),
    create: (role: SaveRoleRequest, mock = USE_MOCK) => client.post<Role>('/api/roles', role, mock),
    /** Full replacement (name, description and scopes). */
    update: (id: string, role: SaveRoleRequest, mock = USE_MOCK) =>
      client.put<Role>(`/api/roles/${id}`, role, mock),
    /** 409 when the role is still assigned to users. */
    remove: (id: string, mock = USE_MOCK) => client.delete<void>(`/api/roles/${id}`, mock),
  },
  // ---- Logs ----
  // logs: {
  //   list: (params: PageQuery = {}, mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', params, mock),
  //   all: (mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', { take: ALL }, mock).then((p) => p.items),
  // },
}
