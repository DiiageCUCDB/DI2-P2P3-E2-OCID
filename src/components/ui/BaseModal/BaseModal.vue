<script setup lang="ts">
import { X } from '@lucide/vue'

defineProps<{ title: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div
    class="base-modal"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
    @keydown.esc="$emit('close')"
  >
    <div class="base-modal__scroll">
      <div class="base-modal__row">
        <h2 class="base-modal__title">{{ title }}</h2>
        <button
          type="button"
          aria-label="Close"
          class="base-modal__icon-button"
          @click="$emit('close')"
        >
          <X :size="20" />
        </button>
      </div>
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss" src="./BaseModal.style.scss"></style>
