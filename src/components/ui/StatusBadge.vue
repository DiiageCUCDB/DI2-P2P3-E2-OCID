<script setup lang="ts">
withDefaults(defineProps<{ muted?: boolean }>(), { muted: false })
</script>

<template>
  <span class="status-badge" :class="muted ? 'status-badge--muted' : 'status-badge--active'">
    <span
      class="status-badge__dot"
      :class="muted ? 'status-badge__dot--muted' : 'status-badge__dot--active'"
    />
    <slot />
  </span>
</template>

<style scoped lang="scss" src="./StatusBadge.style.scss"></style>
