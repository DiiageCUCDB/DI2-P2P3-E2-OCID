import type {
  LogEntry,
  Application,
  ApplicationCredentials,
  CreateApplicationRequest,
  Paged,
  PageQuery,
  Role,
  SaveRoleRequest,
  UpdateApplicationRequest,
  ApiUser,
  EnrollMethod,
  LoginRequest,
  LoginResult,
  MfaSetupResult,
  CreateUserRequest,
  ExternalConnection,
  ExternalProvider,
  AccountProfile,
  AccountSecurity,
  UpdateUserRequest,
} from '@/types'
import { API_URL } from './request'
import { client, USE_MOCK } from './client'

export { ApiError, errorMessage } from './errors'

const ALL = 2_147_483_647

export const api = {
  // ---- Auth ----
  // Registration is not implemented by the API yet: mocked with VITE_USE_MOCK.
  register: (email: string, password: string, mock = USE_MOCK) =>
    client.post<void>('/register', { email, password }, mock),
  verifyTwoFactor: (method: EnrollMethod, code?: string, mock = USE_MOCK) =>
    client.post<void>('/2fa/verify', { method, code }, mock),
  auth: {
    /** Step 1: password. 401 when email, password or client id are wrong. */
    login: (body: LoginRequest, mock = USE_MOCK) =>
      client.post<LoginResult>('/api/auth/login', body, mock),
    /** First sign-in only: new secret as a QR code. */
    mfaSetup: (mfaToken: string, mock = USE_MOCK) =>
      client.post<MfaSetupResult>('/api/auth/2mfa/setup', undefined, mock, mfaToken),
    /** First sign-in only: checks the first code and activates the secret. */
    mfaConfirm: (mfaToken: string, code: string, mock = USE_MOCK) =>
      client.post<void>('/api/auth/2mfa/confirm', { code }, mock, mfaToken),
    /** Next sign-ins: checks the code. */
    mfaVerify: (mfaToken: string, code: string, mock = USE_MOCK) =>
      client.post<void>('/api/auth/2mfa/verify', { code }, mock, mfaToken),
    logout: (mock = USE_MOCK) => client.post<void>('/logout', undefined, mock),
  },
  // External Identity Providers
  external: {
    providers: (mock = false) => client.get<ExternalProvider[]>('/api/external/providers', mock),
    loginUrl: (provider: string) =>
      `${API_URL.replace(/\/+$/, '')}/api/external/${encodeURIComponent(provider)}/login`,
    linkUrl: (provider: string) =>
      `${API_URL.replace(/\/+$/, '')}/api/external/${encodeURIComponent(provider)}/link`,
    connections: (mock = false) =>
      client.get<ExternalConnection[]>('/api/external/connections', mock),
    disconnect: (provider: string, mock = false) =>
      client.delete<void>(`/api/external/connections/${encodeURIComponent(provider)}`, mock),
  },
  // ---- Account ----
  account: {
    me: (mock = false) => client.get<AccountProfile>('/api/account/me', mock),
    security: (mock = false) => client.get<AccountSecurity>('/api/account/security', mock),
  },
  // ---- Users ----
  users: {
    list: (params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<ApiUser> | ApiUser[]>('/api/users', params, mock),
    get: (id: string, mock = USE_MOCK) =>
      client.get<ApiUser>(`/api/users/${encodeURIComponent(id)}`, mock),
    create: (user: CreateUserRequest, mock = USE_MOCK) =>
      client.post<ApiUser>('/api/users', user, mock),
    update: (id: string, user: UpdateUserRequest, mock = USE_MOCK) =>
      client.put<ApiUser>(`/api/users/${encodeURIComponent(id)}`, user, mock),
    remove: (id: string, mock = USE_MOCK) =>
      client.delete<void>(`/api/users/${encodeURIComponent(id)}`, mock),
  },
  logs: {
    list: (params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<LogEntry>>('/api/logs', params, mock),
    getById: (id: string, mock = USE_MOCK) =>
      client.get<LogEntry>(`/api/logs/${encodeURIComponent(id)}`, mock),
  },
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
}
