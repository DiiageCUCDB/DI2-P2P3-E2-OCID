<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import { AlertTriangle, Check, Info, X } from '@lucide/vue'
import { onBeforeUnmount, onMounted } from 'vue'
import type { ToastMessage } from '@/types'

const props = defineProps<{ toast: ToastMessage }>()
const emit = defineEmits<{ dismiss: [id: number] }>()

const variants = {
  success: {
    icon: Check,
    className: 'toast-item--success',
    iconClassName: 'toast-item__icon--success',
  },
  error: {
    icon: AlertTriangle,
    className: 'toast-item--error',
    iconClassName: 'toast-item__icon--error',
  },
  info: { icon: Info, className: 'toast-item--info', iconClassName: 'toast-item__icon--info' },
}

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(() => emit('dismiss', props.toast.id), 4000)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div
    :role="toast.variant === 'error' ? 'alert' : 'status'"
    aria-atomic="true"
    class="toast-item"
    :class="variants[toast.variant].className"
  >
    <span class="toast-item__icon" :class="variants[toast.variant].iconClassName">
      <component :is="variants[toast.variant].icon" :size="18" />
    </span>
    <p class="toast-item__message">{{ toast.message }}</p>
    <BaseIconButton
      label="Dismiss notification"
      class="toast-item__icon-button"
      @click="$emit('dismiss', toast.id)"
    >
      <X :size="18" />
    </BaseIconButton>
  </div>
</template>

<style scoped lang="scss" src="./ToastItem.style.scss"></style>
