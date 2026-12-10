<script setup lang="ts">
import { Loader2, RotateCw } from '@lucide/vue'
import { AlertBanner } from '@/components/ui'
import { useAccountSecurity } from '@/composables/account/useAccountSecurity'
import PasskeysSection from './passkeys/PasskeysSection.vue'

const {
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
} = useAccountSecurity()
</script>

<template>
  <div class="external-connections-view">
    <div
      v-if="callbackNotice"
      class="external-connections-view__notice"
      :class="
        callbackNotice.success
          ? 'external-connections-view__notice--success'
          : 'external-connections-view__notice--error'
      "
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
                  connectionFor(provider.id)?.email ??
                  connectionFor(provider.id)?.displayName ??
                  (connectedProviderIds.has(provider.id.toLowerCase())
                    ? 'Connected account'
                    : provider.enabled
                      ? 'Not connected'
                      : 'Not configured')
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
            :class="{
              'external-connections-view__connect--danger': connectedProviderIds.has(
                provider.id.toLowerCase(),
              ),
            }"
            :disabled="
              loading ||
              unlinkingProvider === provider.id ||
              (!provider.enabled && !connectedProviderIds.has(provider.id.toLowerCase()))
            "
            @click="
              connectedProviderIds.has(provider.id.toLowerCase())
                ? unlink(provider)
                : connect(provider)
            "
          >
            {{
              unlinkingProvider === provider.id
                ? 'Unlinking...'
                : connectedProviderIds.has(provider.id.toLowerCase())
                  ? 'Unlink'
                  : 'Connect account'
            }}
          </button>
        </article>
      </div>

      <p v-else class="external-connections-view__empty">
        No external providers are available right now.
      </p>
    </section>

    <PasskeysSection />

    <section class="external-connections-view__account" aria-label="Account security methods">
      <div class="external-connections-view__account-card">
        <h2 class="external-connections-view__section-title">Sign-in methods</h2>
        <p v-if="profile" class="external-connections-view__account-email">{{ profile.email }}</p>
        <ul v-if="security" class="external-connections-view__security-list">
          <li>
            <span>OCID password</span>
            <span>{{ security.passwordConfigured ? 'Configured' : 'Not configured' }}</span>
          </li>
          <li v-for="provider in security.externalProviders" :key="provider">
            <span>{{ providerName(provider) }}</span>
            <span>Connected</span>
          </li>
        </ul>
        <p
          v-if="security && !security.passwordConfigured && !security.externalProviders.length"
          class="external-connections-view__account-empty"
        >
          No sign-in method is configured.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./AccountSecurityView.style.scss"></style>
