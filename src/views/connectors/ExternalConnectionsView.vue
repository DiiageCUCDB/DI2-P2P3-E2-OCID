<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Loader2, RotateCw } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertBanner, PageIntro } from '@/components/ui'
import { api, errorMessage } from '@/lib/api'
import type { ExternalConnection, ExternalProvider } from '@/types'

const route = useRoute()
const router = useRouter()
const providers = ref<ExternalProvider[]>([])
const connections = ref<ExternalConnection[]>([])
const loading = ref(false)
const error = ref('')
const callbackOutcome = ref(typeof route.query.external === 'string' ? route.query.external : '')

const callbackNotice = computed(() => {
  if (callbackOutcome.value === 'link-failed') {
    return { success: false, message: 'The external account could not be linked. Please try again.' }
  }

  if (callbackOutcome.value.startsWith('linked-')) {
    const providerId = callbackOutcome.value.slice('linked-'.length).toLowerCase()
    const providerName =
      providers.value.find((provider) => provider.id.toLowerCase() === providerId)?.name ?? providerId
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

function connect(provider: ExternalProvider) {
  if (!provider.enabled || connectedProviderIds.value.has(provider.id.toLowerCase())) return
  window.location.assign(api.auth.linkUrl(provider.id))
}

async function load() {
  loading.value = true
  error.value = ''

  const [providerResult, connectionResult] = await Promise.allSettled([
    api.auth.providers(false),
    api.auth.connections(false),
  ])

  if (providerResult.status === 'fulfilled') providers.value = providerResult.value
  else error.value = errorMessage(providerResult.reason)

  if (connectionResult.status === 'fulfilled') connections.value = connectionResult.value
  else error.value ||= errorMessage(connectionResult.reason)

  loading.value = false
}

onMounted(() => {
  if (callbackOutcome.value) {
    void router.replace({ query: { ...route.query, external: undefined } })
  }
  void load()
})
</script>

<template>
  <div class="external-connections-view">
    <PageIntro page="connectors" />

    <div
      v-if="callbackNotice"
      class="external-connections-view__notice"
      :class="callbackNotice.success
        ? 'external-connections-view__notice--success'
        : 'external-connections-view__notice--error'"
      :role="callbackNotice.success ? 'status' : 'alert'"
    >
      {{ callbackNotice.message }}
    </div>

    <AlertBanner v-if="error">
      {{ error }}
      <template #action>
        <button type="button" class="external-connections-view__retry" @click="load">
          <RotateCw :size="15" /> Retry
        </button>
      </template>
    </AlertBanner>

    <section class="external-connections-view__section" aria-label="External providers">
      <div v-if="loading" class="external-connections-view__loading" role="status">
        <Loader2 :size="20" class="external-connections-view__spinner" />
        Loading connected accounts...
      </div>

      <div v-else-if="providers.length" class="external-connections-view__grid">
        <article
          v-for="provider in providers"
          :key="provider.id"
          class="external-connections-view__card"
        >
          <div class="external-connections-view__card-header">
            <span class="external-connections-view__provider-icon" aria-hidden="true">
              {{ provider.name.slice(0, 1) }}
            </span>
            <div class="external-connections-view__provider-info">
              <h2 class="external-connections-view__provider-name">{{ provider.name }}</h2>
              <p class="external-connections-view__provider-state">
                {{
                  connectionFor(provider.id)?.email
                    ?? connectionFor(provider.id)?.displayName
                    ?? (connectedProviderIds.has(provider.id.toLowerCase())
                      ? 'Connected account'
                      : provider.enabled ? 'Not connected' : 'Not configured')
                }}
              </p>
            </div>
            <span
              v-if="connectedProviderIds.has(provider.id.toLowerCase())"
              class="external-connections-view__badge"
            >
              Connected
            </span>
          </div>

          <button
            type="button"
            class="external-connections-view__connect"
            :disabled="!provider.enabled || connectedProviderIds.has(provider.id.toLowerCase())"
            @click="connect(provider)"
          >
            {{ connectedProviderIds.has(provider.id.toLowerCase()) ? 'Connected' : 'Connect account' }}
          </button>
        </article>
      </div>

      <p v-else class="external-connections-view__empty">
        No external providers are available right now.
      </p>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./ExternalConnectionsView.style.scss"></style>