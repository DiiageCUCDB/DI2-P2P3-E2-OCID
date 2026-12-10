import { onBeforeUnmount } from 'vue'

// Mock backend latency. Pending timers are cleared when the component unmounts,
// so a navigation never triggers a stale callback.
export function useDelay() {
  const timers = new Set<number>()

  const delay = (callback: () => void, ms = 900) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      callback()
    }, ms)
    timers.add(id)
  }

  onBeforeUnmount(() => {
    timers.forEach((id) => window.clearTimeout(id))
    timers.clear()
  })

  return { delay }
}
