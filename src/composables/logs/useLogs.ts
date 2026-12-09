import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { api, errorMessage } from '@/lib/api'
import { useDebounce } from '@/composables/useDebounce'
import type { LogEntry } from '@/types'

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 250

export function useLogs() {
  const search = ref('')
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const logs = ref<LogEntry[]>([])
  const total = ref(0)
  const skip = ref(0)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const page = computed(() => Math.floor(skip.value / PAGE_SIZE) + 1)
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
  const rangeStart = computed(() => (total.value === 0 ? 0 : skip.value + 1))
  const rangeEnd = computed(() => Math.min(skip.value + logs.value.length, total.value))

  let latestRequestId = 0

  const load = async () => {
    const requestId = ++latestRequestId
    loading.value = true
    error.value = null

    try {
      const result = await api.logs.list(
        {
          q: debouncedSearch.value.trim() || undefined,
          skip: skip.value,
          take: PAGE_SIZE,
        },
        true,
      )
      if (requestId !== latestRequestId) return
      logs.value = result.items
      total.value = result.total
    } catch (cause) {
      if (requestId !== latestRequestId) return
      logs.value = []
      total.value = 0
      error.value = errorMessage(cause)
    } finally {
      if (requestId === latestRequestId) loading.value = false
    }
  }

  watch(search, () => {
    skip.value = 0
    error.value = null
  })

  watch(debouncedSearch, () => void load())

  const goToPage = (nextPage: number) => {
    const boundedPage = Math.max(1, Math.min(nextPage, pageCount.value))
    skip.value = (boundedPage - 1) * PAGE_SIZE
    void load()
  }

  const previousPage = () => goToPage(page.value - 1)
  const nextPage = () => goToPage(page.value + 1)

  onMounted(() => void load())
  onBeforeUnmount(() => {
    latestRequestId++
  })

  return {
    search,
    logs,
    total,
    skip,
    page,
    pageCount,
    pageSize: PAGE_SIZE,
    rangeStart,
    rangeEnd,
    loading,
    error,
    refresh: load,
    previousPage,
    nextPage,
  }
}
