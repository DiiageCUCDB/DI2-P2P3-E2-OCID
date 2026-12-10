<script setup lang="ts">
import { AlertTriangle, ArrowLeft, ChevronRight, KeyRound, Loader2, ShieldCheck } from '@lucide/vue'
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
    <button type="button" class="two-factor-view__button" @click="t.back">
      <ArrowLeft :size="16" />
      {{ t.method.value === 'menu' ? 'Back to sign in' : 'Other options' }}
    </button>
    <AccountChip :email="state.identity" />
    <h1 class="two-factor-view__title">
      {{ titles[t.method.value] }}
    </h1>
    <p class="two-factor-view__text">{{ subtitles[t.method.value] }}</p>

    <div v-if="t.error.value" role="alert" class="two-factor-view__row">
      <AlertTriangle class="two-factor-view__icon" :size="17" />
      <span>{{ t.error.value }}</span>
    </div>

    <div v-if="t.method.value === 'menu'" class="two-factor-view__box">
      <button
        v-for="o in options"
        :key="o.id"
        type="button"
        class="two-factor-view__button-2"
        @click="t.go(o.id)"
      >
        <span class="two-factor-view__icon-box">
          <component :is="o.icon" :size="20" />
        </span>
        <span class="two-factor-view__text-2">
          <span class="two-factor-view__text-3">{{ o.title }}</span>
          <span class="two-factor-view__text-4">{{ o.desc }}</span>
        </span>
        <ChevronRight :size="18" class="two-factor-view__icon-2" />
      </button>
    </div>

    <form
      v-else-if="t.method.value === 'mfa'"
      class="two-factor-view__form"
      @submit.prevent="t.submitMfa"
    >
      <input
        :value="t.code.value"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="000000"
        aria-label="6-digit code"
        autofocus
        class="two-factor-view__input"
        @input="t.setCode(($event.target as HTMLInputElement).value)"
      />
      <button :disabled="t.loading.value" class="two-factor-view__button-3">
        <template v-if="t.loading.value">
          <Loader2 :size="18" class="two-factor-view__spinner" /> Verifying...
        </template>
        <template v-else>Verify and sign in</template>
      </button>
    </form>

    <div v-else class="two-factor-view__box-2">
      <p class="two-factor-view__text-5">
        Your device will ask you to confirm with a fingerprint, Face ID or a security key.
      </p>
      <button
        type="button"
        :disabled="t.loading.value"
        class="two-factor-view__button-4"
        @click="t.finish"
      >
        <template v-if="t.loading.value">
          <Loader2 :size="18" class="two-factor-view__spinner-2" /> Waiting for your device...
        </template>
        <template v-else> <KeyRound :size="18" /> Use a passkey </template>
      </button>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="./TwoFactorView.style.scss"></style>
