<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { ArrowLeft, Check, ChevronRight, Copy, KeyRound, Loader2, ShieldCheck } from '@lucide/vue'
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
      class="auth-form__button"
      @click="t.go('menu')"
    >
      <ArrowLeft :size="16" /> Other options
    </button>
    <AccountChip :email="state.identity" />
    <h1 class="auth-form__title">{{ titles[t.step.value] }}</h1>
    <p class="auth-form__text">{{ subtitles[t.step.value] }}</p>

    <AlertBanner v-if="t.error.value" class="auth-form__alert">{{ t.error.value }}</AlertBanner>

    <div v-if="t.step.value === 'menu'" class="auth-form__box">
      <button
        v-for="o in options"
        :key="o.id"
        type="button"
        :disabled="t.enrolled[o.id]"
        class="setup-two-factor-view__button-method"
        @click="t.go(o.id)"
      >
        <span class="setup-two-factor-view__method-icon">
          <component :is="o.icon" :size="20" />
        </span>
        <span class="setup-two-factor-view__method-body">
          <span class="setup-two-factor-view__method-title">{{ o.title }}</span>
          <span class="setup-two-factor-view__method-description">{{ o.desc }}</span>
        </span>
        <span v-if="t.enrolled[o.id]" class="setup-two-factor-view__method-status">
          <Check :size="16" /> Enabled
        </span>
        <ChevronRight v-else :size="18" class="setup-two-factor-view__method-chevron" />
      </button>
      <BaseButton
        type="button"
        :disabled="!t.canContinue.value"
        @click="t.finish"
        class="auth-form__action"
      >
        Continue
      </BaseButton>
    </div>

    <LoadingState
      v-else-if="t.step.value === 'mfa' && t.loadingSetup.value"
      label="Preparing your QR code…"
    />

    <form
      v-else-if="t.step.value === 'mfa' && t.otpauth.value"
      class="auth-form__form"
      @submit.prevent="t.confirmMfa"
    >
      <div class="setup-two-factor-view__card">
        <img
          :src="t.qr.value"
          alt="QR code to add this account to your authenticator app"
          class="setup-two-factor-view__qr"
        />
        <div class="setup-two-factor-view__eyebrow">Setup key</div>
        <div class="setup-two-factor-view__secret">
          <code class="setup-two-factor-view__code">{{ t.secret.value }}</code>
          <BaseIconButton
            label="Copy setup key"
            class="setup-two-factor-view__button-copy"
            @click="copy(t.secret.value.replace(/ /g, ''))"
          >
            <Check v-if="copied" :size="14" />
            <Copy v-else :size="14" />
            {{ copied ? 'Copied' : 'Copy' }}
          </BaseIconButton>
        </div>
        <a :href="t.otpauth.value" class="setup-two-factor-view__link">
          Open in authenticator app
        </a>
      </div>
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
        <template v-else>Verify and enable</template>
      </BaseButton>
    </form>

    <BaseButton
      v-else-if="t.step.value === 'passkey'"
      type="button"
      :disabled="t.loading.value"
      @click="t.enroll('passkey')"
      class="auth-form__action"
    >
      <template v-if="t.loading.value">
        <Loader2 :size="18" class="auth-form__passkey-spinner" /> Waiting for your device...
      </template>
      <template v-else> <KeyRound :size="18" /> Create a passkey </template>
    </BaseButton>
  </AuthShell>
</template>

<style scoped lang="scss" src="@/styles/auth.scss"></style>
<style scoped lang="scss" src="./SetupTwoFactorView.style.scss"></style>
