import { ref } from 'vue'
import type { Notify, ToastMessage } from '@/types'

// Shared toast queue: any component can notify, <ToastContainer /> renders the queue.
const toasts = ref<ToastMessage[]>([])
let nextId = 0

const dismiss = (id: number) => {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

const notify: Notify = (variant, message) => {
  toasts.value.push({ id: nextId++, variant, message })
}

export function useToast() {
  return { toasts, notify, dismiss }
}
