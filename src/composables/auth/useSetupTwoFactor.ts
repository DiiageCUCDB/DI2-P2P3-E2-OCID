import { computed, reactive, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { useDelay } from '@/composables/useDelay'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

// Mock TOTP secret shown to the user (a real one comes from the backend).
const generateSecret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => BASE32[b % 32])
    .join('')
    .replace(/(.{4})/g, '$1 ')
    .trim()

// Enrollment of the second factor right after registration: at least one method is required.
export function useSetupTwoFactor() {
  const auth = useAuth()
  const { delay } = useDelay()

  const step = ref<TwoFactorMethod>('menu')
  const enrolled = reactive<Record<EnrollMethod, boolean>>({ mfa: false, passkey: false })
  const secret = generateSecret()
  const code = ref('')
  const error = ref('')
  const loading = ref(false)

  const canContinue = computed(() => enrolled.mfa || enrolled.passkey)

  const go = (s: TwoFactorMethod) => {
    error.value = ''
    code.value = ''
    loading.value = false
    step.value = s
  }

  // Simulated backend calls: replace with real TOTP confirmation / WebAuthn registration.
  const enroll = (method: EnrollMethod) => {
    loading.value = true
    delay(() => {
      loading.value = false
      enrolled[method] = true
      go('menu')
    }, 1200)
  }

  const confirmMfa = () => {
    if (!/^\d{6}$/.test(code.value)) return (error.value = 'The code must contain 6 digits.')
    error.value = ''
    enroll('mfa')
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
    secret,
    code,
    setCode,
    error,
    loading,
    enroll,
    confirmMfa,
    finish,
  }
}
