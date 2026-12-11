import { computed, ref, watch } from 'vue'
import { api, errorMessage } from '@/lib/api'
import type { Scope } from '@/types'
import { useDebounce } from '../useDebounce'

export const SCOPES_PAGE_SIZE = 10

/** Wait after the last keystroke before the search is sent to the API. */
const SEARCH_DELAY_MS = 300

/**
 * State of the read-only scope list: search by name (`QUERY /api/scopes`) and pagination.
 * The API returns every matching scope at once, so pages are cut on the client.
 */
export function useScopes(pageSize = SCOPES_PAGE_SIZE) {
  const scopes = ref<Scope[]>([])
  const search = ref('')
  const page = ref(1)
  const loading = ref(false)
  const error = ref('')

  const debouncedSearch = useDebounce(search, SEARCH_DELAY_MS)

  const total = computed(() => scopes.value.length)
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
  const pageItems = computed(() =>
    scopes.value.slice((page.value - 1) * pageSize, page.value * pageSize),
  )
  const searching = computed(() => debouncedSearch.value.trim() !== '')

  const countLabel = computed(() => {
    if (total.value === 0) return '0 scopes'
    const first = (page.value - 1) * pageSize + 1
    const last = first + pageItems.value.length - 1
    return `${first}–${last} of ${total.value} ${total.value === 1 ? 'scope' : 'scopes'}`
  })

  // Only the latest request may update the screen: a slow, older answer must not overwrite a newer one.
  let latest = 0

  async function load() {
    const request = ++latest
    loading.value = true
    error.value = ''
    try {
      const result = await api.scopes.list({ name: debouncedSearch.value.trim() })
      if (request !== latest) return
      scopes.value = result
      // The last page can vanish when the list shrinks on reload.
      page.value = Math.min(page.value, Math.max(1, Math.ceil(result.length / pageSize)))
    } catch (e) {
      if (request === latest) error.value = errorMessage(e)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  // A new search always starts from the first page.
  watch(debouncedSearch, () => {
    page.value = 1
    void load()
  })
  void load()

  return {
    scopes,
    pageItems,
    search,
    page,
    pageCount,
    loading,
    error,
    searching,
    countLabel,
    reload: load,
  }
}
