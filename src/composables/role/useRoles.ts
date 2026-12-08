import { computed, ref, watch } from 'vue'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { Role } from '@/types'
import { useDebounce } from '../useDebounce'
import { useToast } from '../useToast'

export const ROLES_PAGE_SIZE = 10

/** Wait after the last keystroke before the search is sent to the API. */
const SEARCH_DELAY_MS = 300

/**
 * State and actions of the role list: search (`QUERY /api/roles`), pagination and deletion.
 * Load failures are exposed in `error`; delete results are reported through toasts.
 */
export function useRoles(pageSize = ROLES_PAGE_SIZE) {
  const { notify } = useToast()

  const roles = ref<Role[]>([])
  const total = ref(0)
  const search = ref('')
  const page = ref(1)
  const loading = ref(false)
  const error = ref('')

  const toDelete = ref<Role | null>(null)
  const deleting = ref(false)

  const debouncedSearch = useDebounce(search, SEARCH_DELAY_MS)

  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
  const searching = computed(() => debouncedSearch.value.trim() !== '')

  const countLabel = computed(() => {
    if (total.value === 0) return '0 roles'
    const first = (page.value - 1) * pageSize + 1
    const last = first + roles.value.length - 1
    return `${first}–${last} of ${total.value} ${total.value === 1 ? 'role' : 'roles'}`
  })

  // Only the latest request may update the screen: a slow, older answer must not overwrite a newer one.
  let latest = 0

  async function load() {
    const request = ++latest
    loading.value = true
    error.value = ''
    try {
      const result = await api.roles.list({
        q: debouncedSearch.value.trim(),
        skip: (page.value - 1) * pageSize,
        take: pageSize,
      })
      if (request !== latest) return

      total.value = result.total
      // The last page can vanish (e.g. after deleting its only row): step back, the page watcher reloads.
      const lastPage = Math.max(1, Math.ceil(result.total / pageSize))
      if (result.items.length === 0 && page.value > lastPage) {
        page.value = lastPage
        return
      }
      roles.value = result.items
    } catch (e) {
      if (request === latest) error.value = errorMessage(e)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  // A new search always starts from the first page.
  watch(debouncedSearch, () => {
    page.value = 1
  })
  watch([debouncedSearch, page], load, { immediate: true })

  function askDelete(role: Role) {
    toDelete.value = role
  }

  function cancelDelete() {
    if (!deleting.value) toDelete.value = null
  }

  async function confirmDelete() {
    const role = toDelete.value
    if (!role || deleting.value) return

    deleting.value = true
    try {
      await api.roles.remove(role.id)
      notify('success', `Role "${role.name}" deleted.`)
      toDelete.value = null
      await load()
    } catch (e) {
      // 409: the role is still assigned to users. 404: someone else already deleted it.
      notify('error', errorMessage(e))
      toDelete.value = null
      if (e instanceof ApiError && e.status === 404) await load()
    } finally {
      deleting.value = false
    }
  }

  return {
    roles,
    total,
    search,
    page,
    pageCount,
    pageSize,
    loading,
    error,
    searching,
    countLabel,
    toDelete,
    deleting,
    reload: load,
    askDelete,
    cancelDelete,
    confirmDelete,
  }
}
