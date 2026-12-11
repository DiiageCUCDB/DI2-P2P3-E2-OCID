import { ApiError } from '@/lib/api/errors'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/data/oidc'
import { bodyOf, type MockContext, type MockRoutes } from './helpers'

const MOCK_TOKEN = 'mock-token'
const MOCK_MFA_TOKEN = 'mock-mfa-token'
const MOCK_OTPAUTH =
  'otpauth://totp/AccessFlow:admin%40accessflow.fr?secret=JBSWY3DPEHPK3PXP&issuer=AccessFlow'

let mfaConfigured = false
const checkCode = (ctx: MockContext) => {
  const { code = '' } = bodyOf<{ code: string }>(ctx)
  if (!/^\d{6}$/.test(code) || code === '000000') throw new ApiError('Unauthorized', 401)
}

export const authMocks: MockRoutes = {
  'POST /logout': () => undefined,

  'POST /api/auth/login': (ctx) => {
    const { email = '', password = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase().includes('locked'))
      throw new ApiError('This account is locked. Contact your administrator.', 423)
    if (email.toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD)
      throw new ApiError('Unauthorized', 401)
    return { mfaToken: MOCK_MFA_TOKEN, firstConnexion: !mfaConfigured }
  },

  'POST /api/auth/2mfa/setup': () => {
    if (mfaConfigured) throw new ApiError('Unauthorized', 401)
    return { otpauthUri: MOCK_OTPAUTH }
  },

  'POST /api/auth/2mfa/confirm': (ctx) => {
    if (mfaConfigured) throw new ApiError('Unauthorized', 401)
    checkCode(ctx)
    mfaConfigured = true
    return undefined
  },

  'POST /api/auth/2mfa/verify': (ctx) => {
    if (!mfaConfigured) throw new ApiError('Unauthorized', 401)
    checkCode(ctx)
    return undefined
  },

  'POST /2fa/verify': () => ({ token: MOCK_TOKEN }),

  'POST /register': (ctx) => {
    const { email = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase() === DEMO_EMAIL)
      throw new ApiError('An account already exists with this email.', 409)
    return { email, token: MOCK_TOKEN }
  },
}
