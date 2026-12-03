import type {
  Application,
  ApplicationCredentials,
  CreateApplicationRequest,
  Paged,
  PageQuery,
  Role,
  SaveRoleRequest,
  UpdateApplicationRequest,
} from '@/types'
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
  // ---- Applications ----
  applications: {
    /** QUERY /api/applications: filter (`q`, on name or client id) and page (`skip` / `take`). */
    list: (params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<Application>>('/api/applications', params, mock),
    all: (mock = USE_MOCK) =>
      client
        .query<Paged<Application>>('/api/applications', { take: ALL }, mock)
        .then((p) => p.items),
    get: (id: string, mock = USE_MOCK) => client.get<Application>(`/api/applications/${id}`, mock),
    /** The answer holds the client secret of a confidential client: it is shown once, never again. */
    create: (application: CreateApplicationRequest, mock = USE_MOCK) =>
      client.post<ApplicationCredentials>('/api/applications', application, mock),
    /** Full replacement (name, first-party, redirect URIs and scopes). The client type cannot change. */
    update: (id: string, application: UpdateApplicationRequest, mock = USE_MOCK) =>
      client.put<Application>(`/api/applications/${id}`, application, mock),
    /** New secret for a confidential client; the old one stops working at once. 409 for a public client. */
    regenerateSecret: (id: string, mock = USE_MOCK) =>
      client.post<ApplicationCredentials>(`/api/applications/${id}/secret`, undefined, mock),
    /** Also deletes the application's redirect URIs, scopes and tokens. */
    remove: (id: string, mock = USE_MOCK) => client.delete<void>(`/api/applications/${id}`, mock),
  },
  // ---- Logs ----
  // logs: {
  //   list: (params: PageQuery = {}, mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', params, mock),
  //   all: (mock = USE_MOCK) =>
  //     client.query<Paged<LogEntry>>('/logs', { take: ALL }, mock).then((p) => p.items),
  // },
}
