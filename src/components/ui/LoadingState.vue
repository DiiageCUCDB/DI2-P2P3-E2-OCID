<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'

withDefaults(defineProps<{ label?: string }>(), { label: 'Loading…' })
</script>

<template>
  <div class="loading-state" role="status">
    <LoaderCircle :size="18" class="loading-state__spinner" />
    <span>{{ label }}</span>
  </div>
</template>

<style scoped lang="scss" src="./LoadingState.style.scss"></style>
