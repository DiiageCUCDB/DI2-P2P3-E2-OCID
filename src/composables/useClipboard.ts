import { onBeforeUnmount, ref } from 'vue'

export function useClipboard(resetAfterMs = 1200) {
  const copied = ref(false)
  let timer: number | undefined

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text)
    copied.value = true
    window.clearTimeout(timer)
    timer = window.setTimeout(() => (copied.value = false), resetAfterMs)
  }

  onBeforeUnmount(() => window.clearTimeout(timer))

  return { copied, copy }
}
