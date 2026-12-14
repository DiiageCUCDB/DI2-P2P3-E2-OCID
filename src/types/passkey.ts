/** A passkey registered on the signed-in account (GET /api/account/passkeys). Never holds key material. */
export type Passkey = {
  id: string
  name: string
  isBackedUp: boolean
  createdAt: string
  lastUsedAt: string | null
}

/**
 * Start of a WebAuthn ceremony: `options` go to the browser as-is, `flowId` comes back with the answer
 * so the API can find the single-use challenge it stored.
 */
export type PasskeyOptions<T = unknown> = {
  flowId: string
  options: T
}

/** User recognised by POST /api/auth/passkey/login/verify; the API has opened the session cookie. */
export type PasskeySignInResult = {
  userId: string
  email: string
}
