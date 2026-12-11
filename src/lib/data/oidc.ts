// Mocked OpenID Connect values shown on the sign-in and consent screens.
export const OIDC_REDIRECT_URI = 'http://localhost:5173/api/callback'
export const OIDC_CLIENT_NAME = 'AccessFlow Admin Console'
export const OIDC_CLIENT_ID = import.meta.env.VITE_OIDC_CLIENT_ID?.trim() || 'admin-dashboard'
export const DEMO_EMAIL = 'admin@accessflow.fr'
export const DEMO_PASSWORD = 'demopassword'

export const CONSENT_SCOPES = [
  {
    scope: 'openid',
    title: 'Verify your identity',
    desc: 'Confirm who you are with a signed ID token.',
  },
  { scope: 'profile', title: 'View your profile', desc: 'Your name and avatar.' },
  { scope: 'email', title: 'View your email address', desc: 'Your primary email address.' },
] as const
