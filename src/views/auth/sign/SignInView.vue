<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from '@lucide/vue'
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
      class="auth-form__button"
      @click="s.back"
    >
      <ArrowLeft :size="16" /> Back
    </button>
    <h1 class="auth-form__title">
      {{ s.step.value === 'identifier' ? 'Sign in' : 'Enter your password' }}
    </h1>
    <p class="auth-form__text">
      {{
        s.step.value === 'identifier'
          ? `to continue to ${OIDC_CLIENT_NAME}`
          : 'Use the password for your AccessFlow account.'
      }}
    </p>

    <AlertBanner v-if="s.notice.value && !s.error.value" variant="info" class="auth-form__alert">{{
      s.notice.value
    }}</AlertBanner>
    <AlertBanner v-if="s.error.value" class="auth-form__alert">{{ s.error.value }}</AlertBanner>

    <template v-if="s.step.value === 'identifier'">
      <form class="auth-form__form" novalidate @submit.prevent="s.next">
        <input
          v-model="s.email.value"
          type="email"
          placeholder="Email address"
          aria-label="Email address"
          autocomplete="username"
          autofocus
          class="auth-form__input"
        />
        <BaseButton type="submit" class="auth-form__action">Next</BaseButton>
      </form>

      <div v-if="s.providers.value.length || s.passkeySupported" class="sign-in-view__hint">
        <span class="sign-in-view__divider-label" />
        or
        <span class="sign-in-view__divider-line" />
      </div>

      <div class="auth-form__box">
        <button
          v-if="s.passkeySupported"
          type="button"
          class="sign-in-view__secondary-button"
          :disabled="s.passkeyLoading.value"
          @click="s.passkey"
        >
          <Loader2 v-if="s.passkeyLoading.value" :size="18" class="auth-form__passkey-spinner" />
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

    <form v-else class="sign-in-view__password-form" @submit.prevent="s.submit">
      <AccountChip :email="s.email.value" />
      <div class="sign-in-view__password-field">
        <input
          v-model="s.password.value"
          :type="s.showPassword.value ? 'text' : 'password'"
          placeholder="Password"
          aria-label="Password"
          autocomplete="current-password"
          autofocus
          class="auth-form__input auth-form__input--with-icon"
        />
        <BaseIconButton
          class="sign-in-view__reveal"
          :label="s.showPassword.value ? 'Hide password' : 'Show password'"
          @click="s.toggleShowPassword"
        >
          <EyeOff v-if="s.showPassword.value" :size="17" />
          <Eye v-else :size="17" />
        </BaseIconButton>
      </div>
      <BaseButton :disabled="s.loading.value" type="submit" class="auth-form__action">
        <template v-if="s.loading.value">
          <Loader2 :size="18" class="auth-form__passkey-spinner" /> Signing in...
        </template>
        <template v-else>Sign in</template>
      </BaseButton>
    </form>
  </AuthShell>
</template>

<style scoped lang="scss" src="@/styles/auth.scss"></style>
<style scoped lang="scss" src="./SignInView.style.scss"></style>
