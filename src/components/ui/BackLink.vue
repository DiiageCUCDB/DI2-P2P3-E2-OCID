<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

defineProps<{ to: string }>()
</script>

<template>
  <RouterLink :to="to" class="back-link">
    <ArrowLeft :size="16" />
    <span><slot /></span>
  </RouterLink>
</template>

<style scoped lang="scss" src="./BackLink.style.scss"></style>
