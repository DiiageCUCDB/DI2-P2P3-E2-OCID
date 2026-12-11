<script setup lang="ts">
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  KeyRound,
  Loader2,
  ShieldCheck,
} from '@lucide/vue'
import type { Component } from 'vue'
import { AccountChip, AuthShell, LoadingState } from '@/components/ui'
import { useAuth } from '@/composables/auth/useAuth'
import { useClipboard } from '@/composables/useClipboard'
import { useSetupTwoFactor } from '@/composables/auth/useSetupTwoFactor'
import type { EnrollMethod, TwoFactorMethod } from '@/types'

const { state } = useAuth()
const t = useSetupTwoFactor()
const { copied, copy } = useClipboard()

const options: { id: EnrollMethod; title: string; desc: string; icon: Component }[] = [
  {
    id: 'passkey',
    title: 'Passkey',
    desc: 'Fingerprint, Face ID or security key.',
    icon: KeyRound,
  },
  {
    id: 'mfa',
    title: 'Authenticator app (MFA)',
    desc: '6-digit code from an authenticator app.',
    icon: ShieldCheck,
  },
]

const titles: Record<TwoFactorMethod, string> = {
  menu: 'Set up two-factor authentication',
  mfa: 'Set up your authenticator app',
  passkey: 'Create a passkey',
}

const subtitles: Record<TwoFactorMethod, string> = {
  menu: 'Set up at least one method to protect your account.',
  mfa: 'Add the key below to your authenticator app, then enter the code it shows.',
  passkey: 'Your device will ask you to confirm with a fingerprint, Face ID or a security key.',
}
</script>

<template>
  <!-- Shown after registration: at least one second factor must be enrolled to continue. -->
  <AuthShell>
    <button
      v-if="t.step.value !== 'menu'"
      type="button"
      class="setup-two-factor-view__button"
      @click="t.go('menu')"
    >
      <ArrowLeft :size="16" /> Other options
    </button>
    <AccountChip :email="state.identity" />
    <h1 class="setup-two-factor-view__title">{{ titles[t.step.value] }}</h1>
    <p class="setup-two-factor-view__text">{{ subtitles[t.step.value] }}</p>

    <div v-if="t.error.value" role="alert" class="setup-two-factor-view__row">
      <AlertTriangle class="setup-two-factor-view__icon" :size="17" />
      <span>{{ t.error.value }}</span>
    </div>

    <div v-if="t.step.value === 'menu'" class="setup-two-factor-view__box">
      <button
        v-for="o in options"
        :key="o.id"
        type="button"
        :disabled="t.enrolled[o.id]"
        class="setup-two-factor-view__button-2"
        @click="t.go(o.id)"
      >
        <span class="setup-two-factor-view__icon-box">
          <component :is="o.icon" :size="20" />
        </span>
        <span class="setup-two-factor-view__text-2">
          <span class="setup-two-factor-view__text-3">{{ o.title }}</span>
          <span class="setup-two-factor-view__text-4">{{ o.desc }}</span>
        </span>
        <span v-if="t.enrolled[o.id]" class="setup-two-factor-view__row-2">
          <Check :size="16" /> Enabled
        </span>
        <ChevronRight v-else :size="18" class="setup-two-factor-view__icon-2" />
      </button>
      <button
        type="button"
        :disabled="!t.canContinue.value"
        class="setup-two-factor-view__button-3"
        @click="t.finish"
      >
        Continue
      </button>
    </div>

    <LoadingState
      v-else-if="t.step.value === 'mfa' && t.loadingSetup.value"
      label="Preparing your QR code…"
    />

    <form
      v-else-if="t.step.value === 'mfa' && t.otpauth.value"
      class="setup-two-factor-view__form"
      @submit.prevent="t.confirmMfa"
    >
      <div class="setup-two-factor-view__card">
        <img
          :src="t.qr.value"
          alt="QR code to add this account to your authenticator app"
          class="setup-two-factor-view__qr"
        />
        <div class="setup-two-factor-view__eyebrow">Setup key</div>
        <div class="setup-two-factor-view__row-3">
          <code class="setup-two-factor-view__code">{{ t.secret.value }}</code>
          <button
            type="button"
            aria-label="Copy setup key"
            class="setup-two-factor-view__button-4"
            @click="copy(t.secret.value.replace(/ /g, ''))"
          >
            <Check v-if="copied" :size="14" />
            <Copy v-else :size="14" />
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
        </div>
        <a :href="t.otpauth.value" class="setup-two-factor-view__link"> Open in authenticator app </a>
      </div>
      <input
        :value="t.code.value"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="000000"
        aria-label="6-digit code"
        autofocus
        class="setup-two-factor-view__input"
        @input="t.setCode(($event.target as HTMLInputElement).value)"
      />
      <button :disabled="t.loading.value" class="setup-two-factor-view__button-5">
        <template v-if="t.loading.value">
          <Loader2 :size="18" class="setup-two-factor-view__spinner" /> Verifying...
        </template>
        <template v-else>Verify and enable</template>
      </button>
    </form>

    <button
      v-else-if="t.step.value === 'passkey'"
      type="button"
      :disabled="t.loading.value"
      class="setup-two-factor-view__button-6"
      @click="t.enroll('passkey')"
    >
      <template v-if="t.loading.value">
        <Loader2 :size="18" class="setup-two-factor-view__spinner-2" /> Waiting for your device...
      </template>
      <template v-else> <KeyRound :size="18" /> Create a passkey </template>
    </button>
  </AuthShell>
</template>

<style scoped lang="scss" src="./SetupTwoFactorView.style.scss"></style>
