import type { AnnexKind } from './annex'

export type AuthScreen =
  'signin' | 'register' | 'setup2fa' | 'twofactor' | 'consent' | 'callback' | AnnexKind
