import QRCode from 'qrcode'
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { mfaErrorMessage } from '@/composables/auth/mfaError'
import { useDelay } from '@/composables/useDelay'
import { api, ApiError, errorMessage } from '@/lib/api'
import { USE_MOCK } from '@/lib/api/client'
import { passkeyCancelled, passkeyErrorMessage, registerPasskeyForMfa } from '@/lib/passkey'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

// Enrollment of the second factor: the user picks a method (menu).
// Authenticator (MFA), when the user opens it:
//   1. POST /api/auth/2mfa/setup   -> shown as a QR code
//   2. POST /api/auth/2mfa/confirm -> first code typed by the user, activates the secret
export function useSetupTwoFactor() {
  const auth = useAuth()
  auth.restoreFromRedirect(true)
  const { delay } = useDelay()

  const step = ref<TwoFactorMethod>('menu')
  const enrolled = reactive<Record<EnrollMethod, boolean>>({ mfa: false, passkey: false })

  const otpauth = ref('')
  const qr = ref('')
  const secret = ref('')
  const loadingSetup = ref(false)

  const code = ref('')
  const error = ref('')
  const loading = ref(false)

  let active = true
  onBeforeUnmount(() => (active = false))

  const canContinue = computed(() => enrolled.mfa || enrolled.passkey)

  const loadSetup = async () => {
    if (otpauth.value || loadingSetup.value) return
    if (!auth.state.mfaToken) {
      auth.state.notice = 'Sign in to set up two-factor authentication.'
      void auth.cancelTwoFactor()
      return
    }
    loadingSetup.value = true
    try {
      const { otpauthUri } = await api.auth.mfaSetup(auth.state.mfaToken)
      const dataUrl = await QRCode.toDataURL(otpauthUri, { margin: 1, width: 192 })
      if (!active) return
      otpauth.value = otpauthUri
      qr.value = dataUrl
      secret.value = (new URL(otpauthUri).searchParams.get('secret') ?? '')
        .replace(/(.{4})/g, '$1 ')
        .trim()
    } catch (exception) {
      if (active)
        error.value =
          exception instanceof ApiError && exception.status === 401
            ? 'Your session expired, or the authenticator is already set up. Sign in again.'
            : errorMessage(exception)
    } finally {
      loadingSetup.value = false
    }
  }

  const go = (s: TwoFactorMethod) => {
    error.value = ''
    code.value = ''
    loading.value = false
    step.value = s
    if (s === 'mfa') void loadSetup()
  }

  // Passkey: real WebAuthn registration against the API (Touch ID / Face ID / security key).
  // With VITE_USE_MOCK there is no API nor authenticator, so the enrollment stays simulated.
  const enroll = async (method: EnrollMethod) => {
    error.value = ''
    loading.value = true
    if (USE_MOCK) {
      delay(() => {
        loading.value = false
        enrolled[method] = true
        go('menu')
      }, 1200)
      return
    }
    try {
      await registerPasskeyForMfa(auth.state.mfaToken)
      if (active) {
        enrolled[method] = true
        go('menu')
      }
    } catch (e) {
      if (active && !passkeyCancelled(e)) error.value = passkeyErrorMessage(e)
    } finally {
      loading.value = false
    }
  }

  const confirmMfa = async () => {
    if (!/^\d{6}$/.test(code.value)) return (error.value = 'The code must contain 6 digits.')
    error.value = ''
    loading.value = true
    try {
      await api.auth.mfaConfirm(auth.state.mfaToken, code.value)
      if (active) {
        enrolled.mfa = true
        go('menu')
      }
    } catch (e) {
      if (active) {
        code.value = ''
        error.value = mfaErrorMessage(e)
      }
    } finally {
      loading.value = false
    }
  }

  const finish = () => {
    if (!canContinue.value) return (error.value = 'Set up at least one method to continue.')
    auth.completeSetup()
  }

  const setCode = (value: string) => (code.value = value.replace(/\D/g, '').slice(0, 6))

  return {
    step,
    go,
    enrolled,
    canContinue,
    otpauth,
    qr,
    secret,
    loadingSetup,
    code,
    setCode,
    error,
    loading,
    enroll,
    confirmMfa,
    finish,
  }
}
