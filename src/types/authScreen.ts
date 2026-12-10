import type { AnnexKind } from './annex'

export type EnrollMethod = 'mfa' | 'passkey'
export type TwoFactorMethod = 'menu' | EnrollMethod

export type AuthScreen =
  'signin' | 'register' | 'setup2fa' | 'twofactor' | 'consent' | 'callback' | AnnexKind
