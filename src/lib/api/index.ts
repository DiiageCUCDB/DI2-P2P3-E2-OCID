import type {
  LogEntry,
  Application,
  ApplicationCredentials,
  CreateApplicationRequest,
  Paged,
  PageQuery,
  Role,
  Scope,
  ScopeFilter,
  SaveRoleRequest,
  UpdateApplicationRequest,
  ApiUser,
  EnrollMethod,
  LoginRequest,
  LoginResult,
  MfaSetupResult,
  ExternalConnection,
  ExternalProvider,
  AccountProfile,
  AccountSecurity,
  UpdateUserRequest,
  Passkey,
  PasskeyOptions,
  PasskeySignInResult,
} from '@/types'
import { API_URL } from './request'
import { client, USE_MOCK } from './client'

export { ApiError, errorMessage } from './errors'

const ALL = 2_147_483_647

export const api = {
  // ---- Auth ----
  // Auth endpoints use VITE_USE_MOCK by default; pass false for live API requests.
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
    /** First sign-in: a passkey as the second factor (instead of the authenticator app). */
    mfaPasskeyRegisterOptions: <T>(mfaToken: string, mock = false) =>
      client.post<PasskeyOptions<T>>(
        '/api/auth/2mfa/passkey/register/options',
        undefined,
        mock,
        mfaToken,
      ),
    /** On success the API finishes the 2FA setup and opens the session cookie. */
    mfaPasskeyRegisterVerify: (
      mfaToken: string,
      flowId: string,
      credential: unknown,
      mock = false,
    ) =>
      client.post<Passkey>(
        '/api/auth/2mfa/passkey/register/verify',
        { flowId, credential },
        mock,
        mfaToken,
      ),
    /** Next sign-ins: a passkey of this account as the second factor. */
    mfaPasskeyLoginOptions: <T>(mfaToken: string, mock = false) =>
      client.post<PasskeyOptions<T>>(
        '/api/auth/2mfa/passkey/login/options',
        undefined,
        mock,
        mfaToken,
      ),
    /** On success the API opens the session cookie. */
    mfaPasskeyLoginVerify: (mfaToken: string, flowId: string, credential: unknown, mock = false) =>
      client.post<void>(
        '/api/auth/2mfa/passkey/login/verify',
        { flowId, credential },
        mock,
        mfaToken,
      ),
    /** Next sign-ins: checks the code. */
    mfaVerify: (mfaToken: string, code: string, mock = USE_MOCK) =>
      client.post<void>('/api/auth/2mfa/verify', { code }, mock, mfaToken),
    /** Not implemented by the API yet (mocked). Answers like login, to enroll the second factor. */
    register: (email: string, password: string, mock = USE_MOCK) =>
      client.post<LoginResult>('/api/auth/register', { email, password }, mock),
    verifyTwoFactor: (method: EnrollMethod, code?: string, mock = USE_MOCK) =>
      client.post<void>('/api/auth/2fa/verify', { method, code }, mock),
    logout: (mock = USE_MOCK) => client.post<void>('/api/auth/logout', undefined, mock),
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
  // ---- Passkeys (WebAuthn) ----
  // Each ceremony is two calls: "options" returns a single-use challenge, "verify" sends the signed answer.
  passkeys: {
    registerOptions: <T>(mock = false) =>
      client.post<PasskeyOptions<T>>('/api/auth/passkey/register/options', undefined, mock),
    registerVerify: (flowId: string, credential: unknown, name?: string, mock = false) =>
      client.post<Passkey>('/api/auth/passkey/register/verify', { flowId, credential, name }, mock),
    loginOptions: <T>(mock = false) =>
      client.post<PasskeyOptions<T>>('/api/auth/passkey/login/options', undefined, mock),
    /** On success the API opens the session cookie, like an external sign-in. */
    loginVerify: (flowId: string, credential: unknown, mock = false) =>
      client.post<PasskeySignInResult>(
        '/api/auth/passkey/login/verify',
        { flowId, credential },
        mock,
      ),
    list: (mock = false) => client.get<Passkey[]>('/api/account/passkeys', mock),
    remove: (id: string, mock = false) =>
      client.delete<void>(`/api/account/passkeys/${encodeURIComponent(id)}`, mock),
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
  userRoles: {
    queryUsers: (roleId: string, params: PageQuery = {}, mock = USE_MOCK) =>
      client.query<Paged<ApiUser>>(`/api/user-roles/${encodeURIComponent(roleId)}`, params, mock),
    assign: (userId: string, roleId: string, mock = USE_MOCK) =>
      client.put<void>(
        `/api/user-roles/${encodeURIComponent(userId)}/${encodeURIComponent(roleId)}`,
        undefined,
        mock,
      ),
    remove: (userId: string, roleId: string, mock = USE_MOCK) =>
      client.delete<void>(
        `/api/user-roles/${encodeURIComponent(userId)}/${encodeURIComponent(roleId)}`,
        mock,
      ),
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
  // ---- Scopes ----
  scopes: {
    /** GET /api/scopes: every scope, sorted by name. */
    all: (mock = USE_MOCK) => client.get<Scope[]>('/api/scopes', mock),
    /** QUERY /api/scopes: every scope matching the filters, sorted by name (the API does not page). */
    list: (filter: ScopeFilter = {}, mock = USE_MOCK) =>
      client.query<Scope[]>('/api/scopes', filter, mock),
    /** GET /api/scopes/{id}: 404 when the scope does not exist. */
    get: (id: string, mock = USE_MOCK) => client.get<Scope>(`/api/scopes/${id}`, mock),
  },
}
