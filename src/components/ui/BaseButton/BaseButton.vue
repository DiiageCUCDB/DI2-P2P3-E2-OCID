<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import type { ButtonVariant } from '@/types/button'

withDefaults(
  defineProps<{ variant?: ButtonVariant; type?: 'button' | 'submit'; to?: RouteLocationRaw }>(),
  {
    variant: 'primary',
    type: 'button',
  },
)
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    v-bind="to ? { to } : { type }"
    class="button"
    :class="`button--${variant}`"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss" src="./BaseButton.style.scss"></style>
