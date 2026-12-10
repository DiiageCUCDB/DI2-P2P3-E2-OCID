import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, errorMessage } from '@/lib/api'
import type { AccountProfile, AccountSecurity, ExternalConnection, ExternalProvider } from '@/types'

export function useAccountSecurity() {
  const route = useRoute()
  const router = useRouter()
  const providers = ref<ExternalProvider[]>([])
  const connections = ref<ExternalConnection[]>([])
  const profile = ref<AccountProfile | null>(null)
  const security = ref<AccountSecurity | null>(null)
  const loading = ref(false)
  const unlinkingProvider = ref<string | null>(null)
  const error = ref('')
  const callbackOutcome = ref(typeof route.query.external === 'string' ? route.query.external : '')

  const callbackNotice = computed(() => {
    if (callbackOutcome.value === 'link-failed') {
      return {
        success: false,
        message: 'The external account could not be linked. Please try again.',
      }
    }

    if (callbackOutcome.value.startsWith('linked-')) {
      const providerId = callbackOutcome.value.slice('linked-'.length).toLowerCase()
      const providerName =
        providers.value.find((provider) => provider.id.toLowerCase() === providerId)?.name ??
        providerId
      return { success: true, message: `${providerName} account linked successfully.` }
    }

    return null
  })

  const connectedProviderIds = computed(
    () => new Set(connections.value.map((connection) => connection.provider.toLowerCase())),
  )

  function connectionFor(providerId: string) {
    return connections.value.find(
      (connection) => connection.provider.toLowerCase() === providerId.toLowerCase(),
    )
  }

  function providerName(providerId: string) {
    const provider = providers.value.find(
      (item) => item.id.toLowerCase() === providerId.toLowerCase(),
    )
    return provider?.name ?? providerId
  }

  function connect(provider: ExternalProvider) {
    if (!provider.enabled || connectedProviderIds.value.has(provider.id.toLowerCase())) return
    window.location.assign(api.external.linkUrl(provider.id))
  }

  async function unlink(provider: ExternalProvider) {
    if (!connectedProviderIds.value.has(provider.id.toLowerCase())) return

    unlinkingProvider.value = provider.id
    error.value = ''
    try {
      await api.external.disconnect(provider.id, false)
      await load()
    } catch (reason) {
      error.value = errorMessage(reason)
    } finally {
      unlinkingProvider.value = null
    }
  }

  async function load() {
    loading.value = true
    error.value = ''

    const [providerResult, connectionResult, profileResult, securityResult] =
      await Promise.allSettled([
        api.external.providers(false),
        api.external.connections(false),
        api.account.me(false),
        api.account.security(false),
      ])

    if (providerResult.status === 'fulfilled') providers.value = providerResult.value
    else error.value = errorMessage(providerResult.reason)

    if (connectionResult.status === 'fulfilled') connections.value = connectionResult.value
    else error.value ||= errorMessage(connectionResult.reason)

    if (profileResult.status === 'fulfilled') profile.value = profileResult.value
    else error.value ||= errorMessage(profileResult.reason)

    if (securityResult.status === 'fulfilled') security.value = securityResult.value
    else error.value ||= errorMessage(securityResult.reason)

    loading.value = false
  }

  onMounted(() => {
    if (callbackOutcome.value) {
      void router.replace({ query: { ...route.query, external: undefined } })
    }
    void load()
  })

  return {
    providers,
    connections,
    profile,
    security,
    loading,
    unlinkingProvider,
    error,
    callbackNotice,
    connectedProviderIds,
    connectionFor,
    providerName,
    connect,
    unlink,
    load,
  }
}
