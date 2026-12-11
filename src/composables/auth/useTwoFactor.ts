import { onBeforeUnmount, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { api, errorMessage } from '@/lib/api'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

// Second step after the password: the user picks a passkey or an authenticator (MFA) code.
export function useTwoFactor() {
  const auth = useAuth()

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

  // POST /2fa/verify (real or mocked) before completing the second-factor step.
  const verify = async (chosen: EnrollMethod, value?: string) => {
    error.value = ''
    loading.value = true
    try {
      await api.auth.verifyTwoFactor(chosen, value)
      if (active) void auth.completeTwoFactor()
    } catch (e) {
      if (active) error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  // Passkey button.
  const finish = () => verify('passkey')

  const submitMfa = () => {
    if (!/^\d{6}$/.test(code.value)) return (error.value = 'The code must contain 6 digits.')
    return verify('mfa', code.value)
  }

  const setCode = (value: string) => (code.value = value.replace(/\D/g, '').slice(0, 6))

  const back = () => (method.value === 'menu' ? auth.cancelTwoFactor() : go('menu'))

  return { method, go, back, code, setCode, error, loading, finish, submitMfa }
}
