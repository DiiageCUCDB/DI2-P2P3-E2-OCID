<script setup lang="ts">
import { AlertTriangle, Info } from '@lucide/vue'

withDefaults(defineProps<{ variant?: 'error' | 'info' }>(), { variant: 'error' })
</script>

<template>
  <div class="alert-banner" :class="`alert-banner--${variant}`" role="alert">
    <component
      :is="variant === 'info' ? Info : AlertTriangle"
      :size="18"
      class="alert-banner__icon"
    />
    <p class="alert-banner__message"><slot /></p>
    <slot name="action" />
  </div>
</template>

<style scoped lang="scss" src="./AlertBanner.style.scss"></style>
