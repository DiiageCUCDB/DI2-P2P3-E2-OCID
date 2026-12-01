import type { AuthScreen } from '@/types'

// Each auth screen is a URL route. The callback matches OIDC_REDIRECT_URI (/auth/callback).
export const ROUTES: Record<AuthScreen | 'home' | 'roles', string> = {
  home: '/',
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
