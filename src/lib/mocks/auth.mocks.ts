import { ApiError } from '@/lib/api/errors'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/data/oidc'
import { bodyOf, type MockRoutes } from './helpers'

const MOCK_TOKEN = 'mock-token'

export const authMocks: MockRoutes = {
  'POST /logout': () => undefined,

  'POST /login': (ctx) => {
    const { email = '', password = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase().includes('locked'))
      throw new ApiError('This account is locked. Contact your administrator.', 423)
    if (email.toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD)
      throw new ApiError('Invalid email or password.', 401)
    return { token: MOCK_TOKEN, email: DEMO_EMAIL }
  },

  'POST /register': (ctx) => {
    const { email = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase() === DEMO_EMAIL)
      throw new ApiError('An account already exists with this email.', 409)
    return { email }
  },

  'POST /2fa/verify': (ctx) => {
    const { method, code = '' } = bodyOf<{ method: 'mfa' | 'passkey'; code: string }>(ctx)
    if (method === 'mfa' && !/^\d{6}$/.test(code))
      throw new ApiError('The code must contain 6 digits.', 400)
    return { token: MOCK_TOKEN }
  },
}
