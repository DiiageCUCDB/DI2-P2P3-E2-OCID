<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import { X } from '@lucide/vue'

defineProps<{ title: string; subtitle?: string }>()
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
      <div class="base-modal__header">
        <div>
          <h2 class="base-modal__title">{{ title }}</h2>
          <p v-if="subtitle" class="base-modal__subtitle">{{ subtitle }}</p>
        </div>
        <BaseIconButton label="Close" @click="$emit('close')">
          <X :size="20" />
        </BaseIconButton>
      </div>
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss" src="./BaseModal.style.scss"></style>
