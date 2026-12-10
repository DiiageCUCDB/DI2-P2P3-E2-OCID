import type { AuthScreen, Page } from '@/types'

// Each auth screen is a URL route. The callback matches OIDC_REDIRECT_URI (/auth/callback).
export const ROUTES: Record<AuthScreen | Page, string> = {
  logs: '/logs',
  dashboard: '/dashboard',
  users: '/users',
  applications: '/applications',
  roles: '/roles',
  scopes: '/scopes',
  account: '/account',
  signin: '/signin',
  register: '/register',
  setup2fa: '/setup-2fa',
  twofactor: '/2fa',
  consent: '/consent',
  callback: '/auth/callback',
  terms: '/terms',
  privacy: '/privacy',
  help: '/help',
}

/** URLs for the account sections under the single account sidebar entry. */
export const ACCOUNT_ROUTES = {
  security: `${ROUTES.account}/security`,
  applications: `${ROUTES.account}/applications`,
}

/** URLs of the application pages (`/applications`, `/applications/create`, `/applications/:id`, `.../edit`). */
export const APPLICATION_ROUTES = {
  list: ROUTES.applications,
  create: `${ROUTES.applications}/create`,
  detail: (id: string) => `${ROUTES.applications}/${encodeURIComponent(id)}`,
  edit: (id: string) => `${ROUTES.applications}/${encodeURIComponent(id)}/edit`,
}

/** URLs of the role pages (`/roles`, `/roles/create`, `/roles/:id`, `/roles/:id/edit`). */
export const ROLE_ROUTES = {
  list: ROUTES.roles,
  create: `${ROUTES.roles}/create`,
  detail: (id: string) => `${ROUTES.roles}/${encodeURIComponent(id)}`,
  edit: (id: string) => `${ROUTES.roles}/${encodeURIComponent(id)}/edit`,
}
