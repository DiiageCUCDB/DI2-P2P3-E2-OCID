<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { ArrowLeft, ChevronRight, KeyRound, Loader2, ShieldCheck } from '@lucide/vue'
import type { Component } from 'vue'
import { AccountChip, AuthShell } from '@/components/ui'
import { useAuth } from '@/composables/auth/useAuth'
import { useTwoFactor } from '@/composables/auth/useTwoFactor'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

const { state } = useAuth()
const t = useTwoFactor()

const options: { id: EnrollMethod; title: string; desc: string; icon: Component }[] = [
  {
    id: 'passkey',
    title: 'Passkey',
    desc: 'Fingerprint, Face ID or security key.',
    icon: KeyRound,
  },
  {
    id: 'mfa',
    title: 'Authenticator code (MFA)',
    desc: '6-digit code from your authenticator app.',
    icon: ShieldCheck,
  },
]

const titles: Record<TwoFactorMethod, string> = {
  menu: "Verify it's you",
  mfa: 'Authenticator code',
  passkey: 'Passkey',
}

const subtitles: Record<TwoFactorMethod, string> = {
  menu: 'Choose how you want to complete your sign-in.',
  mfa: 'Enter the code shown in your authenticator app.',
  passkey: 'Confirm with this device.',
}
</script>

<template>
  <!-- Shown right after the password step: the user chooses passkey or MFA as second factor. -->
  <AuthShell>
    <button type="button" class="auth-form__button" @click="t.back">
      <ArrowLeft :size="16" />
      {{ t.method.value === 'menu' ? 'Back to sign in' : 'Other options' }}
    </button>
    <AccountChip :email="state.identity" />
    <h1 class="auth-form__title">
      {{ titles[t.method.value] }}
    </h1>
    <p class="auth-form__text">{{ subtitles[t.method.value] }}</p>

    <AlertBanner v-if="t.error.value" class="auth-form__alert">{{ t.error.value }}</AlertBanner>

    <div v-if="t.method.value === 'menu'" class="auth-form__box">
      <button
        v-for="o in options"
        :key="o.id"
        type="button"
        class="two-factor-view__button-method"
        @click="t.go(o.id)"
      >
        <span class="two-factor-view__method-icon">
          <component :is="o.icon" :size="20" />
        </span>
        <span class="two-factor-view__method-body">
          <span class="two-factor-view__method-title">{{ o.title }}</span>
          <span class="two-factor-view__method-description">{{ o.desc }}</span>
        </span>
        <ChevronRight :size="18" class="two-factor-view__method-chevron" />
      </button>
    </div>

    <form
      v-else-if="t.method.value === 'mfa'"
      class="auth-form__form"
      @submit.prevent="t.submitMfa"
    >
      <input
        :value="t.code.value"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="000000"
        aria-label="6-digit code"
        autofocus
        class="auth-form__input"
        @input="t.setCode(($event.target as HTMLInputElement).value)"
      />
      <BaseButton :disabled="t.loading.value" type="submit" class="auth-form__action">
        <template v-if="t.loading.value">
          <Loader2 :size="18" class="auth-form__spinner" /> Verifying...
        </template>
        <template v-else>Verify and sign in</template>
      </BaseButton>
    </form>

    <div v-else class="two-factor-view__passkey">
      <p class="two-factor-view__passkey-hint">
        Your device will ask you to confirm with a fingerprint, Face ID or a security key.
      </p>
      <BaseButton
        type="button"
        :disabled="t.loading.value"
        @click="t.finish"
        class="auth-form__action"
      >
        <template v-if="t.loading.value">
          <Loader2 :size="18" class="auth-form__passkey-spinner" /> Waiting for your device...
        </template>
        <template v-else> <KeyRound :size="18" /> Use a passkey </template>
      </BaseButton>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="@/styles/auth.scss"></style>
<style scoped lang="scss" src="./TwoFactorView.style.scss"></style>
