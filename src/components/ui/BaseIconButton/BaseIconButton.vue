<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <button type="button" class="icon-button" :aria-label="label">
    <slot />
  </button>
</template>

<style scoped lang="scss">
// :where() keeps specificity low so a parent class can restyle or hide the button.
:where(.icon-button) {
  display: inline-flex;
  border-radius: 0.5rem;
  padding: 0.375rem;
  color: var(--color-text-subtle);
  cursor: pointer;
}

:where(.icon-button:hover) {
  background-color: var(--color-surface-subtle);
  color: var(--color-text-strong);
}
</style>
