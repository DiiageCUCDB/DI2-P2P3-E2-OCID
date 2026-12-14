<script setup lang="ts">
import { AlertTriangle, ArrowLeft, Eye, EyeOff, KeyRound, Info, Loader2 } from '@lucide/vue'
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AccountChip, AuthShell } from '@/components/ui'
import { useSignIn } from '@/composables/auth/useSignIn'
import { OIDC_CLIENT_NAME } from '@/lib/data/oidc'
import { ROUTES } from '@/types/routes'

const s = useSignIn()
const route = useRoute()
const router = useRouter()

const EXTERNAL_ERRORS: Record<string, string> = {
  existing_account:
    'An account already exists for this email. Sign in the way you did before, then connect this provider from External connectors.',
  external_failed: 'The external sign-in was cancelled or failed. Please try again.',
}

onMounted(() => {
  void s.loadProviders()

  const code = route.query.error
  if (typeof code === 'string') {
    s.error.value = EXTERNAL_ERRORS[code] ?? EXTERNAL_ERRORS.external_failed!
  }

  const externalOutcome = route.query.external
  if (typeof externalOutcome === 'string') {
    void router.replace({ path: ROUTES.account, query: { external: externalOutcome } })
  }
})
</script>

<template>
  <AuthShell>
    <button
      v-if="s.step.value === 'password'"
      type="button"
      aria-label="Back"
      class="sign-in-view__button"
      @click="s.back"
    >
      <ArrowLeft :size="16" /> Back
    </button>
    <h1 class="sign-in-view__title">
      {{ s.step.value === 'identifier' ? 'Sign in' : 'Enter your password' }}
    </h1>
    <p class="sign-in-view__text">
      {{
        s.step.value === 'identifier'
          ? `to continue to ${OIDC_CLIENT_NAME}`
          : 'Use the password for your AccessFlow account.'
      }}
    </p>

    <div v-if="s.notice.value && !s.error.value" role="alert" class="sign-in-view__row">
      <Info class="sign-in-view__icon" :size="17" />
      <span>{{ s.notice.value }}</span>
    </div>
    <div v-if="s.error.value" role="alert" class="sign-in-view__row-2">
      <AlertTriangle class="sign-in-view__icon-2" :size="17" />
      <span>{{ s.error.value }}</span>
    </div>

    <template v-if="s.step.value === 'identifier'">
      <form class="sign-in-view__form" novalidate @submit.prevent="s.next">
        <input
          v-model="s.email.value"
          type="email"
          placeholder="Email address"
          aria-label="Email address"
          autocomplete="username"
          autofocus
          class="sign-in-view__input"
        />
        <button class="sign-in-view__button-2">Next</button>
      </form>

      <div v-if="s.providers.value.length || s.passkeySupported" class="sign-in-view__hint">
        <span class="sign-in-view__text-2" />
        or
        <span class="sign-in-view__text-3" />
      </div>

      <div class="sign-in-view__box">
        <button
          v-if="s.passkeySupported"
          type="button"
          class="sign-in-view__secondary-button"
          :disabled="s.passkeyLoading.value"
          @click="s.passkey"
        >
          <Loader2 v-if="s.passkeyLoading.value" :size="18" class="sign-in-view__spinner-2" />
          <KeyRound v-else :size="18" aria-hidden="true" />
          {{ s.passkeyLoading.value ? 'Waiting for your passkey...' : 'Sign in with a passkey' }}
        </button>
        <button
          v-for="provider in s.providers.value"
          :key="provider.id"
          type="button"
          class="sign-in-view__secondary-button"
          @click="s.federate(provider.id)"
        >
          <span aria-hidden="true" class="sign-in-view__heading">
            {{ provider.name.slice(0, 1) }}
          </span>
          Continue with {{ provider.name }}
        </button>
      </div>
    </template>

    <form v-else class="sign-in-view__form-2" @submit.prevent="s.submit">
      <AccountChip :email="s.email.value" />
      <div class="sign-in-view__field">
        <input
          v-model="s.password.value"
          :type="s.showPassword.value ? 'text' : 'password'"
          placeholder="Password"
          aria-label="Password"
          autocomplete="current-password"
          autofocus
          class="sign-in-view__input-2"
        />
        <button
          type="button"
          :aria-label="s.showPassword.value ? 'Hide password' : 'Show password'"
          class="sign-in-view__button-3"
          @click="s.toggleShowPassword"
        >
          <EyeOff v-if="s.showPassword.value" :size="17" />
          <Eye v-else :size="17" />
        </button>
      </div>
      <button :disabled="s.loading.value" class="sign-in-view__button-4">
        <template v-if="s.loading.value">
          <Loader2 :size="18" class="sign-in-view__spinner-2" /> Signing in...
        </template>
        <template v-else>Sign in</template>
      </button>
    </form>
  </AuthShell>
</template>

<style scoped lang="scss" src="./SignInView.style.scss"></style>
