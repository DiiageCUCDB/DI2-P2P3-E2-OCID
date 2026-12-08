<script setup lang="ts">
import { CircleUserRound, Fingerprint, Mail, ShieldCheck } from '@lucide/vue'
import type { Component } from 'vue'
import { AccountChip, AuthShell } from '@/components/ui'
import { useAuth } from '@/composables/auth/useAuth'
import { CONSENT_SCOPES, OIDC_CLIENT_NAME, OIDC_REDIRECT_URI } from '@/lib/data/oidc'

const { state, allow, deny } = useAuth()

const scopeIcons: Record<string, Component> = {
  openid: Fingerprint,
  profile: CircleUserRound,
  email: Mail,
}
</script>

<template>
  <AuthShell>
    <AccountChip :email="state.identity" />
    <div class="consent-view__row">
      <span class="consent-view__icon-box">
        <ShieldCheck :size="22" />
      </span>
      <h1 class="consent-view__title">{{ OIDC_CLIENT_NAME }} wants to access your account</h1>
    </div>
    <p class="consent-view__text">This application will be able to:</p>
    <ul class="consent-view__list">
      <li v-for="s in CONSENT_SCOPES" :key="s.scope" class="consent-view__item">
        <span class="consent-view__icon-box-2">
          <component :is="scopeIcons[s.scope]" :size="18" />
        </span>
        <div class="consent-view__box">
          <div class="consent-view__text-2">{{ s.title }}</div>
          <div class="consent-view__hint">{{ s.desc }}</div>
        </div>
        <code class="consent-view__code">
          {{ s.scope }}
        </code>
      </li>
    </ul>
    <p class="consent-view__hint-2">
      After you allow, you will be redirected to
      <span class="consent-view__text-3">{{ OIDC_REDIRECT_URI }}</span
      >. You can revoke this access at any time.
    </p>
    <div class="consent-view__grid">
      <button type="button" class="consent-view__secondary-button" @click="deny">Deny</button>
      <button type="button" autofocus class="consent-view__primary-button" @click="allow">
        Allow
      </button>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="./ConsentView.style.scss"></style>
