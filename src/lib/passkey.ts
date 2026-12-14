import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
  WebAuthnError,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from '@simplewebauthn/browser'
import { api, errorMessage } from '@/lib/api'
import type { Passkey, PasskeySignInResult } from '@/types'

/** True when this browser can create and use passkeys (WebAuthn). */
export const passkeysSupported = () => browserSupportsWebAuthn()

/**
 * Adds a passkey to the signed-in account: the API sends a challenge, the device signs it after
 * Face ID / fingerprint / PIN, and the API stores the public key.
 */
export async function registerPasskey(name?: string): Promise<Passkey> {
  const { flowId, options } =
    await api.passkeys.registerOptions<PublicKeyCredentialCreationOptionsJSON>()
  const credential = await startRegistration({ optionsJSON: options })
  return api.passkeys.registerVerify(flowId, credential, name?.trim() || undefined)
}

/** Signs in with a passkey the browser already knows for this site: no email or password needed. */
export async function signInWithPasskey(): Promise<PasskeySignInResult> {
  const { flowId, options } =
    await api.passkeys.loginOptions<PublicKeyCredentialRequestOptionsJSON>()
  const credential = await startAuthentication({ optionsJSON: options })
  return api.passkeys.loginVerify(flowId, credential)
}

/**
 * First sign-in, 2FA setup: creates a passkey as the second factor. Needs the mfaToken from the
 * password step; on success the API finishes the setup and opens the session.
 */
export async function registerPasskeyForMfa(mfaToken: string): Promise<Passkey> {
  const { flowId, options } =
    await api.auth.mfaPasskeyRegisterOptions<PublicKeyCredentialCreationOptionsJSON>(mfaToken)
  const credential = await startRegistration({ optionsJSON: options })
  return api.auth.mfaPasskeyRegisterVerify(mfaToken, flowId, credential)
}

/** Next sign-ins, 2FA step: the passkey must belong to the account that typed the password. */
export async function verifyPasskeyForMfa(mfaToken: string): Promise<void> {
  const { flowId, options } =
    await api.auth.mfaPasskeyLoginOptions<PublicKeyCredentialRequestOptionsJSON>(mfaToken)
  const credential = await startAuthentication({ optionsJSON: options })
  await api.auth.mfaPasskeyLoginVerify(mfaToken, flowId, credential)
}

/** True when the user closed the passkey prompt (or it timed out): not worth an error message. */
export function passkeyCancelled(reason: unknown) {
  const cause = reason instanceof WebAuthnError ? reason.cause : reason
  return (
    (reason instanceof WebAuthnError && reason.code === 'ERROR_CEREMONY_ABORTED') ||
    (cause instanceof DOMException && cause.name === 'NotAllowedError')
  )
}

/** Human-readable message for a failed passkey ceremony. */
export function passkeyErrorMessage(reason: unknown) {
  if (
    reason instanceof WebAuthnError &&
    reason.code === 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED'
  )
    return 'This device already holds a passkey for your account.'
  if (reason instanceof WebAuthnError) return reason.message
  return errorMessage(reason)
}
