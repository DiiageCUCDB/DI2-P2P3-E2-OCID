import type { AuthScreen, Page } from '@/types'

// Each auth screen is a URL route. The callback matches OIDC_REDIRECT_URI (/auth/callback).
export const ROUTES: Record<AuthScreen | Page, string> = {
  dashboard: '/dashboard',
  users: '/users',
  applications: '/applications',
  logs: '/logs',
  roles: '/roles',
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

/** URLs of the role pages (`/roles`, `/roles/create`, `/roles/:id`, `/roles/:id/edit`). */
export const ROLE_ROUTES = {
  list: ROUTES.roles,
  create: `${ROUTES.roles}/create`,
  detail: (id: string) => `${ROUTES.roles}/${encodeURIComponent(id)}`,
  edit: (id: string) => `${ROUTES.roles}/${encodeURIComponent(id)}/edit`,
}
