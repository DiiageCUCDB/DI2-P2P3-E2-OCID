<script setup lang="ts">
import { AlertTriangle } from '@lucide/vue'
</script>

<template>
  <div class="alert-banner" role="alert">
    <AlertTriangle :size="18" class="alert-banner__icon" />
    <p class="alert-banner__text"><slot /></p>
    <slot name="action" />
  </div>
</template>

<style scoped lang="scss" src="./AlertBanner.style.scss"></style>
