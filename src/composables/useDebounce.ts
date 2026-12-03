import { onBeforeUnmount, readonly, ref, watch, type Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delay: number) {
  const debouncedValue = ref(source.value) as Ref<T>
  let timeout: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    if (timeout !== undefined) clearTimeout(timeout)
    timeout = setTimeout(() => {
      debouncedValue.value = value
      timeout = undefined
    }, delay)
  })

  onBeforeUnmount(() => {
    if (timeout !== undefined) clearTimeout(timeout)
  })

  return readonly(debouncedValue)
}
