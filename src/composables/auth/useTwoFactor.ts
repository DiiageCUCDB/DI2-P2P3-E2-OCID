import { onBeforeUnmount, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { mfaErrorMessage } from '@/composables/auth/mfaError'
import { api, errorMessage } from '@/lib/api'
import { USE_MOCK } from '@/lib/api/client'
import { passkeyCancelled, passkeyErrorMessage, verifyPasskeyForMfa } from '@/lib/passkey'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

// Second step after the password: the user picks a passkey or an authenticator (MFA) code.
export function useTwoFactor() {
  const auth = useAuth()
  auth.restoreFromRedirect(false)

  const method = ref<TwoFactorMethod>('menu')
  const code = ref('')
  const error = ref('')
  const loading = ref(false)

  let active = true
  onBeforeUnmount(() => (active = false))

  const go = (m: TwoFactorMethod) => {
    error.value = ''
    code.value = ''
    loading.value = false
    method.value = m
  }

  const verify = async (chosen: EnrollMethod, value?: string) => {
    error.value = ''
    loading.value = true
    try {
      if (chosen === 'mfa') await api.auth.mfaVerify(auth.state.mfaToken, value ?? '')
      // Passkey: real WebAuthn check against the API; simulated with VITE_USE_MOCK (no authenticator).
      else if (USE_MOCK) await api.auth.verifyTwoFactor(chosen, value)
      else await verifyPasskeyForMfa(auth.state.mfaToken)
      if (active) void auth.completeTwoFactor()
    } catch (e) {
      if (active) {
        if (chosen === 'mfa') code.value = ''
        if (chosen === 'mfa') error.value = mfaErrorMessage(e)
        else if (!passkeyCancelled(e))
          error.value = USE_MOCK ? errorMessage(e) : passkeyErrorMessage(e)
      }
    } finally {
      loading.value = false
    }
  }

  // Passkey button.
  const finish = () => verify('passkey')

  const submitMfa = () => {
    if (!/^\d{6}$/.test(code.value)) return (error.value = 'The code must contain 6 digits.')
    if (!auth.state.mfaToken) return void auth.cancelTwoFactor()
    return verify('mfa', code.value)
  }

  const setCode = (value: string) => (code.value = value.replace(/\D/g, '').slice(0, 6))

  const back = () => (method.value === 'menu' ? auth.cancelTwoFactor() : go('menu'))

  return { method, go, back, code, setCode, error, loading, finish, submitMfa }
}
