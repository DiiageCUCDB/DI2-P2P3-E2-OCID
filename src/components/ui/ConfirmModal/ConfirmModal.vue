<script setup lang="ts">
import type { ButtonVariant } from '@/types/button'
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseModal from '../BaseModal/BaseModal.vue'

withDefaults(
  defineProps<{
    title: string
    confirmLabel: string
    confirmDisabled?: boolean
    confirmVariant?: ButtonVariant
  }>(),
  {
    confirmDisabled: false,
    confirmVariant: 'danger',
  },
)
defineEmits<{ confirm: []; cancel: [] }>()
</script>

<template>
  <BaseModal :title="title" @close="$emit('cancel')">
    <div class="confirm-modal__body">
      <div class="confirm-modal__message">
        <span class="confirm-modal__icon">
          <slot name="icon" />
        </span>
        <p class="confirm-modal__message-text"><slot /></p>
      </div>
      <div class="confirm-modal__footer">
        <BaseButton variant="secondary" @click="$emit('cancel')">Cancel</BaseButton>
        <BaseButton :variant="confirmVariant" :disabled="confirmDisabled" @click="$emit('confirm')">
          {{ confirmLabel }}
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss" src="./ConfirmModal.style.scss"></style>
