import { ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { Role } from '@/types'
import { ROLE_ROUTES } from '@/types/routes'
import { useToast } from '../useToast'

/**
 * State and actions of one role's detail page: loading by id (reloaded when the id changes) and deletion.
 * A missing role sets `notFound`; any other failure is exposed in `error`.
 */
export function useRole(id: MaybeRefOrGetter<string>) {
  const router = useRouter()
  const { notify } = useToast()

  const role = ref<Role | null>(null)
  const loading = ref(false)
  const error = ref('')
  const notFound = ref(false)

  const confirmingDelete = ref(false)
  const deleting = ref(false)

  // Only the latest request may update the screen (the id can change while a request is in flight).
  let latest = 0

  async function load() {
    const request = ++latest
    role.value = null
    error.value = ''
    notFound.value = false
    loading.value = true
    try {
      const result = await api.roles.get(toValue(id))
      if (request === latest) role.value = result
    } catch (e) {
      if (request !== latest) return
      if (e instanceof ApiError && e.status === 404) notFound.value = true
      else error.value = errorMessage(e)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  // An empty id happens while the route is being left (its params are already gone): nothing to load then.
  watch(
    () => toValue(id),
    (value) => {
      if (value) void load()
    },
    { immediate: true },
  )

  function askDelete() {
    confirmingDelete.value = true
  }

  function cancelDelete() {
    if (!deleting.value) confirmingDelete.value = false
  }

  async function confirmDelete() {
    const current = role.value
    if (!current || deleting.value) return

    deleting.value = true
    try {
      await api.roles.remove(current.id)
      notify('success', `Role "${current.name}" deleted.`)
      await router.push(ROLE_ROUTES.list)
    } catch (e) {
      // 409: the role is still assigned to users. 404: someone else already deleted it.
      notify('error', errorMessage(e))
      confirmingDelete.value = false
      if (e instanceof ApiError && e.status === 404) await load()
    } finally {
      deleting.value = false
    }
  }

  return {
    role,
    loading,
    error,
    notFound,
    reload: load,
    confirmingDelete,
    deleting,
    askDelete,
    cancelDelete,
    confirmDelete,
  }
}
