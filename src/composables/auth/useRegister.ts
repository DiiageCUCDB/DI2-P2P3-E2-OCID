import { computed, onBeforeUnmount, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { api, errorMessage } from '@/lib/api'
import { EMAIL_PATTERN, PASSWORD_RULES } from '@/lib/password'

export function useRegister() {
  const auth = useAuth()

  const email = ref('')
  const password = ref('')
  const confirm = ref('')
  const showPassword = ref(false)
  const error = ref('')
  const loading = ref(false)

  let active = true
  onBeforeUnmount(() => (active = false))

  const checks = computed(() =>
    PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(password.value, email.value.trim()) })),
  )
  const passwordOk = computed(() => checks.value.every((c) => c.ok))
  const mismatch = computed(() => confirm.value.length > 0 && password.value !== confirm.value)

  // POST /register (real or mocked, see VITE_USE_MOCK).
  const submit = async () => {
    const value = email.value.trim()
    if (!EMAIL_PATTERN.test(value)) return (error.value = 'Enter a valid email address.')
    if (!passwordOk.value)
      return (error.value = 'Your password does not meet all the requirements.')
    if (password.value !== confirm.value) return (error.value = 'The two passwords do not match.')
    error.value = ''
    loading.value = true
    try {
      const result = await api.auth.register(value, password.value)
      if (active) void auth.register(value, result.mfaToken)
    } catch (e) {
      if (active) error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  const toggleShowPassword = () => (showPassword.value = !showPassword.value)

  return {
    email,
    password,
    confirm,
    showPassword,
    toggleShowPassword,
    checks,
    mismatch,
    error,
    loading,
    submit,
  }
}
