<script setup lang="ts">
import { Lock } from '@lucide/vue'
import AppLogo from '../AppLogo/AppLogo.vue'
import type { AnnexKind } from '@/types'

withDefaults(defineProps<{ wide?: boolean }>(), { wide: false })

const links: [AnnexKind, string][] = [
  ['terms', 'Terms of use'],
  ['privacy', 'Privacy & cookies'],
  ['help', 'Help'],
]
</script>

<template>
  <!-- Shared layout for every screen of the hosted sign-in flow. -->
  <main class="auth-shell">
    <div class="auth-shell__avatar" />
    <div class="auth-shell__blob--secondary" />
    <section
      class="auth-shell__card"
      :class="wide ? 'auth-shell__card--wide' : 'auth-shell__card--narrow'"
    >
      <div class="auth-shell__logo">
        <AppLogo />
      </div>
      <slot />
    </section>
    <footer class="auth-shell__footer">
      <nav aria-label="Legal" class="auth-shell__nav">
        <button
          v-for="[kind, label] in links"
          :key="kind"
          type="button"
          class="auth-shell__button"
          @click="$emit('open-annex', kind)"
        >
          {{ label }}
        </button>
      </nav>
      <p class="auth-shell__copyright"><Lock :size="12" /> AccessFlow · 2026</p>
    </footer>
  </main>
</template>

<style scoped lang="scss" src="./AuthShell.style.scss"></style>
