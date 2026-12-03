import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import { ROLE_DESCRIPTION_MAX, ROLE_NAME_MAX } from '@/lib/data/constants'
import { scopeOptionsFor } from '@/lib/data/scopes'
import type { RoleFormErrors, RoleFormValues, SaveRoleRequest } from '@/types'
import { ROLE_ROUTES } from '@/types/routes'
import { useToast } from '../useToast'

const emptyForm = (): RoleFormValues => ({ name: '', description: '', scopes: [] })

/**
 * State and actions of the role form, for both creation (`id` undefined) and edition.
 * In edition the role is loaded and the form is filled with it; saving goes to the role's detail page.
 */
export function useRoleForm(id: MaybeRefOrGetter<string | undefined>) {
  const router = useRouter()
  const { notify } = useToast()

  const roleId = computed(() => toValue(id))
  const isEdit = computed(() => roleId.value !== undefined)

  const form = ref<RoleFormValues>(emptyForm())
  const errors = ref<RoleFormErrors>({})
  /** API failure that does not belong to a single field (e.g. unknown scope, network down). */
  const submitError = ref('')
  const submitting = ref(false)

  const loading = ref(false)
  const loadError = ref('')
  const notFound = ref(false)

  /** Scopes the loaded role already had: kept in the picker even when they are not in the catalogue. */
  const loadedScopes = ref<string[]>([])
  const scopeOptions = computed(() => scopeOptionsFor(loadedScopes.value))

  // Only the latest load may fill the form (the id can change while a request is in flight).
  let latest = 0

  async function load() {
    const request = ++latest
    form.value = emptyForm()
    errors.value = {}
    submitError.value = ''
    loadError.value = ''
    notFound.value = false
    loadedScopes.value = []

    const target = roleId.value
    if (target === undefined) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const role = await api.roles.get(target)
      if (request !== latest) return
      form.value = {
        name: role.name,
        description: role.description ?? '',
        scopes: [...role.scopes],
      }
      loadedScopes.value = [...role.scopes]
    } catch (e) {
      if (request !== latest) return
      if (e instanceof ApiError && e.status === 404) notFound.value = true
      else loadError.value = errorMessage(e)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  watch(roleId, load, { immediate: true })

  // Typing in a field clears its message.
  watch(
    () => form.value.name,
    () => (errors.value = { ...errors.value, name: undefined }),
  )
  watch(
    () => form.value.description,
    () => (errors.value = { ...errors.value, description: undefined }),
  )

  /** Mirrors the API rules (`SaveRoleRequest`) so mistakes are caught before the request. */
  function validate(): boolean {
    const next: RoleFormErrors = {}

    const name = form.value.name.trim()
    if (!name) next.name = 'The name is required.'
    else if (name.length > ROLE_NAME_MAX)
      next.name = `The name must be ${ROLE_NAME_MAX} characters or fewer.`

    if (form.value.description.trim().length > ROLE_DESCRIPTION_MAX)
      next.description = `The description must be ${ROLE_DESCRIPTION_MAX} characters or fewer.`

    errors.value = next
    return Object.keys(next).length === 0
  }

  async function submit() {
    if (submitting.value) return
    submitError.value = ''
    if (!validate()) return

    const body: SaveRoleRequest = {
      name: form.value.name.trim(),
      description: form.value.description.trim() || null,
      scopes: [...form.value.scopes],
    }
    const target = roleId.value

    submitting.value = true
    try {
      const saved = target ? await api.roles.update(target, body) : await api.roles.create(body)
      notify('success', target ? `Role "${saved.name}" updated.` : `Role "${saved.name}" created.`)
      await router.push(ROLE_ROUTES.detail(saved.id))
    } catch (e) {
      // 409 means the name is taken: show it on the name field. Anything else goes in the form banner.
      if (e instanceof ApiError && e.status === 409)
        errors.value = { ...errors.value, name: e.message }
      else submitError.value = errorMessage(e)
    } finally {
      submitting.value = false
    }
  }

  return {
    isEdit,
    form,
    errors,
    submitError,
    submitting,
    loading,
    loadError,
    notFound,
    scopeOptions,
    reload: load,
    submit,
  }
}
