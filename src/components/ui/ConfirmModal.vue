<script setup lang="ts">
import BaseModal from './BaseModal.vue'

defineProps<{ title: string; confirmLabel: string }>()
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
        <button type="button" class="confirm-modal__button-2" @click="$emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss" src="./ConfirmModal.style.scss"></style>
