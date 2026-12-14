import { ApiError } from '@/lib/api/errors'
import { DEMO_EMAIL, DEMO_PASSWORD, OIDC_CLIENT_ID } from '@/lib/data/oidc'
import { bodyOf, type MockContext, type MockRoutes } from './helpers'

const MOCK_TOKEN = 'mock-token'
const MOCK_MFA_TOKEN = 'mock-mfa-token'
const MOCK_OTPAUTH =
  'otpauth://totp/AccessFlow:admin%40accessflow.fr?secret=JBSWY3DPEHPK3PXP&issuer=AccessFlow'
const MOCK_ACCOUNTS = new Map([
  [DEMO_EMAIL.toLowerCase(), DEMO_PASSWORD],
  ['visitor@example.com', 'visitor-password'],
])

// Accounts whose authenticator is already set up: the demo accounts sign in straight to the code
// step; a new account (registration) goes through the QR code first. The mock has one session at a
// time, so the account of the last login or registration is the one the 2mfa calls act on.
const mfaConfigured = new Set(MOCK_ACCOUNTS.keys())
let currentEmail = ''
const isConfigured = () => mfaConfigured.has(currentEmail)
const checkCode = (ctx: MockContext) => {
  const { code = '' } = bodyOf<{ code: string }>(ctx)
  if (!/^\d{6}$/.test(code) || code === '000000') throw new ApiError('Unauthorized', 401)
}

export const authMocks: MockRoutes = {
  'POST /api/auth/logout': () => undefined,

  'POST /api/auth/login': (ctx) => {
    const {
      email = '',
      password = '',
      clientId = '',
    } = bodyOf<{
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
    currentEmail = normalizedEmail
    return { mfaToken: MOCK_MFA_TOKEN, firstConnexion: !isConfigured() }
  },

  'POST /api/auth/2mfa/setup': () => {
    if (isConfigured()) throw new ApiError('Unauthorized', 401)
    return { otpauthUri: MOCK_OTPAUTH }
  },

  'POST /api/auth/2mfa/confirm': (ctx) => {
    if (isConfigured()) throw new ApiError('Unauthorized', 401)
    checkCode(ctx)
    mfaConfigured.add(currentEmail)
    return undefined
  },

  'POST /api/auth/2mfa/verify': (ctx) => {
    if (!isConfigured()) throw new ApiError('Unauthorized', 401)
    checkCode(ctx)
    return undefined
  },

  'POST /api/auth/register': (ctx) => {
    const { email = '' } = bodyOf<{ email: string; password: string }>(ctx)
    if (email.toLowerCase() === DEMO_EMAIL)
      throw new ApiError('An account already exists with this email.', 409)
    currentEmail = email.trim().toLowerCase()
    return { mfaToken: MOCK_MFA_TOKEN, firstConnexion: true }
  },

  'POST /api/auth/2fa/verify': (ctx) => {
    const { method, code = '' } = bodyOf<{ method: 'mfa' | 'passkey'; code: string }>(ctx)
    if (method === 'mfa' && !/^\d{6}$/.test(code))
      throw new ApiError('The code must contain 6 digits.', 400)
    return { token: MOCK_TOKEN }
  },
}
