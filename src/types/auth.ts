export type LoginRequest = { email: string; password: string; clientId: string }

export type LoginResult = {
  /** Short-lived token (5 min) that only the 2mfa endpoints accept. */
  mfaToken: string
  /** true: the authenticator is not configured yet (show the QR code). false: ask for the code only. */
  firstConnexion: boolean
}

export type MfaSetupResult = { otpauthUri: string }
