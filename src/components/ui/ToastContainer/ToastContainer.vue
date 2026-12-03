<script setup lang="ts">
import { useToast } from '@/composables/useToast'
import ToastItem from '../ToastItem/ToastItem.vue'

const { toasts, dismiss } = useToast()
</script>

<template>
  <div aria-label="Notifications" class="toast-container">
    <ToastItem v-for="toast in toasts" :key="toast.id" :toast="toast" @dismiss="dismiss" />
  </div>
</template>

<style scoped lang="scss" src="./ToastContainer.style.scss"></style>
