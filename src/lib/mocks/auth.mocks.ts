import { ApiError } from '@/lib/api/errors'
import { DEMO_EMAIL, DEMO_PASSWORD, OIDC_CLIENT_ID } from '@/lib/data/oidc'
import { bodyOf, type MockRoutes } from './helpers'

const MOCK_TOKEN = 'mock-token'
const MOCK_ACCOUNTS = new Map([
  [DEMO_EMAIL.toLowerCase(), DEMO_PASSWORD],
  ['visitor@example.com', 'visitor-password'],
])

export const authMocks: MockRoutes = {
  'POST /api/auth/logout': () => undefined,

  'POST /api/auth/login': (ctx) => {
    const { email = '', password = '', clientId = '' } = bodyOf<{
      email: string
      password: string
      clientId: string
    }>(ctx)
    if (!clientId) throw new ApiError('The ClientId field is required.', 400)
    if (clientId !== OIDC_CLIENT_ID) throw new ApiError('Invalid email or password.', 401)
    if (email.toLowerCase().includes('locked'))
      throw new ApiError('This account is locked. Contact your administrator.', 423)
    const normalizedEmail = email.trim().toLowerCase()
    if (MOCK_ACCOUNTS.get(normalizedEmail) !== password)
      throw new ApiError('Invalid email or password.', 401)
    return { token: MOCK_TOKEN, email: normalizedEmail }
  },

  'POST /api/auth/register': (ctx) => {
    const { email = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase() === DEMO_EMAIL)
      throw new ApiError('An account already exists with this email.', 409)
    return { email }
  },

  'POST /api/auth/2fa/verify': (ctx) => {
    const { method, code = '' } = bodyOf<{ method: 'mfa' | 'passkey'; code: string }>(ctx)
    if (method === 'mfa' && !/^\d{6}$/.test(code))
      throw new ApiError('The code must contain 6 digits.', 400)
    return { token: MOCK_TOKEN }
  },
}
