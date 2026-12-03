import { ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { Application } from '@/types'
import { APPLICATION_ROUTES } from '@/types/routes'
import { useToast } from '../useToast'

/**
 * State and actions of one application's detail page: loading by id (reloaded when the id changes),
 * secret regeneration and deletion. A missing application sets `notFound`; any other failure is in `error`.
 */
export function useApplication(id: MaybeRefOrGetter<string>) {
  const router = useRouter()
  const { notify } = useToast()

  const application = ref<Application | null>(null)
  const loading = ref(false)
  const error = ref('')
  const notFound = ref(false)

  const confirmingDelete = ref(false)
  const deleting = ref(false)

  const confirmingRegenerate = ref(false)
  const regenerating = ref(false)
  /** New secret, shown once in a dialog until `dismissSecret()`; never stored anywhere else. */
  const newSecret = ref<string | null>(null)

  // Only the latest request may update the screen (the id can change while a request is in flight).
  let latest = 0

  async function load() {
    const request = ++latest
    application.value = null
    error.value = ''
    notFound.value = false
    loading.value = true
    try {
      const result = await api.applications.get(toValue(id))
      if (request === latest) application.value = result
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
    const current = application.value
    if (!current || deleting.value) return

    deleting.value = true
    try {
      await api.applications.remove(current.id)
      notify('success', `Application "${current.name}" deleted.`)
      await router.push(APPLICATION_ROUTES.list)
    } catch (e) {
      // 404: someone else already deleted it.
      notify('error', errorMessage(e))
      confirmingDelete.value = false
      if (e instanceof ApiError && e.status === 404) await load()
    } finally {
      deleting.value = false
    }
  }

  function askRegenerate() {
    confirmingRegenerate.value = true
  }

  function cancelRegenerate() {
    if (!regenerating.value) confirmingRegenerate.value = false
  }

  async function confirmRegenerate() {
    const current = application.value
    if (!current || regenerating.value) return

    regenerating.value = true
    try {
      const { application: updated, clientSecret } = await api.applications.regenerateSecret(
        current.id,
      )
      application.value = updated
      newSecret.value = clientSecret
      notify('success', `New secret generated for "${updated.name}".`)
    } catch (e) {
      // 409: public client (no secret). 404: deleted in the meantime.
      notify('error', errorMessage(e))
      if (e instanceof ApiError && e.status === 404) await load()
    } finally {
      confirmingRegenerate.value = false
      regenerating.value = false
    }
  }

  function dismissSecret() {
    newSecret.value = null
  }

  return {
    application,
    loading,
    error,
    notFound,
    reload: load,
    confirmingDelete,
    deleting,
    askDelete,
    cancelDelete,
    confirmDelete,
    confirmingRegenerate,
    regenerating,
    newSecret,
    askRegenerate,
    cancelRegenerate,
    confirmRegenerate,
    dismissSecret,
  }
}
