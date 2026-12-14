<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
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
    <div class="consent-view__heading">
      <span class="consent-view__badge">
        <ShieldCheck :size="22" />
      </span>
      <h1 class="consent-view__title">{{ OIDC_CLIENT_NAME }} wants to access your account</h1>
    </div>
    <p class="consent-view__intro">This application will be able to:</p>
    <ul class="consent-view__list">
      <li v-for="s in CONSENT_SCOPES" :key="s.scope" class="consent-view__item">
        <span class="consent-view__scope-icon">
          <component :is="scopeIcons[s.scope]" :size="18" />
        </span>
        <div class="consent-view__scope-body">
          <div class="consent-view__scope-title">{{ s.title }}</div>
          <div class="consent-view__scope-description">{{ s.desc }}</div>
        </div>
        <code class="consent-view__code">
          {{ s.scope }}
        </code>
      </li>
    </ul>
    <p class="consent-view__redirect-hint">
      After you allow, you will be redirected to
      <span class="consent-view__redirect-uri">{{ OIDC_REDIRECT_URI }}</span
      >. You can revoke this access at any time.
    </p>
    <div class="consent-view__grid">
      <BaseButton variant="secondary" @click="deny">Deny</BaseButton>
      <BaseButton variant="primary" autofocus @click="allow"> Allow </BaseButton>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="./ConsentView.style.scss"></style>
