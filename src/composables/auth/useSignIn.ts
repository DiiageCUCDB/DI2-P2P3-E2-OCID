import { computed, onBeforeUnmount, ref } from 'vue'
import { useAuth } from '@/composables/auth/useAuth'
import { useDelay } from '@/composables/useDelay'
import { api, errorMessage } from '@/lib/api'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/data/oidc'

type Step = 'identifier' | 'password'

// Identifier-first sign-in (email, then password), like a hosted OIDC login page.
export function useSignIn() {
  const auth = useAuth()
  const { delay } = useDelay()

  const step = ref<Step>('identifier')
  const email = ref(DEMO_EMAIL)
  const password = ref(DEMO_PASSWORD)
  const showPassword = ref(false)
  const remember = ref(true)
  const error = ref('')
  const loading = ref(false)
  const notice = computed(() => auth.state.notice)

  // Ignore the response of a request that finishes after the page was left.
  let active = true
  onBeforeUnmount(() => (active = false))

  const next = () => {
    const value = email.value.trim()
    if (!value) return (error.value = 'Enter your email address.')
    if (!value.includes('@')) return (error.value = 'Enter a valid email address.')
    if (value.toLowerCase().includes('locked'))
      return (error.value = 'This account is locked. Contact your administrator.')
    error.value = ''
    step.value = 'password'
  }

  // First factor: POST /login (real or mocked, see VITE_USE_MOCK).
  const submit = async () => {
    if (!password.value) return (error.value = 'Enter your password.')
    error.value = ''
    loading.value = true
    try {
      await api.login(email.value.trim(), password.value)
      if (active) void auth.authenticate(email.value.trim())
    } catch (e) {
      if (active) error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  // Mock federated sign-in (e.g. "Continue with Google"): no endpoint for it yet.
  const federate = () => {
    error.value = ''
    loading.value = true
    delay(() => {
      loading.value = false
      void auth.authenticateFederated(DEMO_EMAIL)
    }, 1200)
  }

  const back = () => {
    error.value = ''
    loading.value = false
    step.value = 'identifier'
  }

  const toggleShowPassword = () => (showPassword.value = !showPassword.value)

  return {
    notice,
    step,
    email,
    password,
    showPassword,
    toggleShowPassword,
    remember,
    error,
    loading,
    next,
    submit,
    federate,
    back,
  }
}
