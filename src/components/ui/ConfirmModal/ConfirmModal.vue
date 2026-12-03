<script setup lang="ts">
import BaseModal from '../BaseModal/BaseModal.vue'

withDefaults(defineProps<{ title: string; confirmLabel: string; confirmDisabled?: boolean }>(), {
  confirmDisabled: false,
})
defineEmits<{ confirm: []; cancel: [] }>()
</script>

<template>
  <BaseModal :title="title" @close="$emit('cancel')">
    <div class="confirm-modal__box">
      <div class="confirm-modal__row">
        <span class="confirm-modal__icon-box">
          <slot name="icon" />
        </span>
        <p class="confirm-modal__text"><slot /></p>
      </div>
      <div class="confirm-modal__row-2">
        <button type="button" class="confirm-modal__button" @click="$emit('cancel')">Cancel</button>
        <button
          type="button"
          class="confirm-modal__button-2"
          :disabled="confirmDisabled"
          @click="$emit('confirm')"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss" src="./ConfirmModal.style.scss"></style>
