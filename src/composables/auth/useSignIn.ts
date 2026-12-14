import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/auth/useAuth'
import { api, ApiError, errorMessage } from '@/lib/api'
import { DEMO_EMAIL, DEMO_PASSWORD, OIDC_CLIENT_ID } from '@/lib/data/oidc'
import {
  passkeyCancelled,
  passkeyErrorMessage,
  passkeysSupported,
  signInWithPasskey,
} from '@/lib/passkey'
import type { ExternalProvider } from '@/types'
import { ACCOUNT_ROUTES } from '@/types/routes'

type Step = 'identifier' | 'password'

// Identifier-first sign-in (email, then password), like a hosted OIDC login page.
export function useSignIn() {
  const auth = useAuth()
  const router = useRouter()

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
      const value = email.value.trim()
      const result = await api.auth.login({
        email: value,
        password: password.value,
        clientId: OIDC_CLIENT_ID,
      })
      if (active) void auth.authenticate(value, result)
    } catch (e) {
      if (active)
        error.value =
          e instanceof ApiError && e.status === 401 ? 'Invalid email or password.' : errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  // Federated sign-in: full-page navigation, the API runs the whole flow and sets the session cookie.
  const providers = ref<ExternalProvider[]>([])
  const loadProviders = async () => {
    try {
      const all = await api.external.providers()
      if (active) providers.value = all.filter((provider) => provider.enabled)
    } catch {
      // No API (mock-only development): password sign-in stays available.
    }
  }
  const federate = (provider: string) => window.location.assign(api.external.loginUrl(provider))

  // Passkey sign-in: the device signs the API's challenge; on success the API opens the session cookie,
  // like an external sign-in, so we land on the account area.
  const passkeySupported = passkeysSupported()
  const passkeyLoading = ref(false)
  const passkey = async () => {
    if (!passkeySupported || passkeyLoading.value) return
    error.value = ''
    passkeyLoading.value = true
    try {
      await signInWithPasskey()
      if (active) await router.push(ACCOUNT_ROUTES.security)
    } catch (e) {
      if (active && !passkeyCancelled(e)) error.value = passkeyErrorMessage(e)
    } finally {
      passkeyLoading.value = false
    }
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
    providers,
    loadProviders,
    federate,
    passkeySupported,
    passkeyLoading,
    passkey,
    back,
  }
}
