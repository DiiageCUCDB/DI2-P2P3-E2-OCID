import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import { APPLICATION_NAME_MAX } from '@/lib/data/constants'
import { parseRedirectUris, redirectUrisError } from '@/lib/data/redirect-uris'
import { scopeOptionsFor } from '@/lib/data/scopes'
import type {
  Application,
  ApplicationFormErrors,
  ApplicationFormValues,
  UpdateApplicationRequest,
} from '@/types'
import { APPLICATION_ROUTES } from '@/types/routes'
import { useToast } from '../useToast'

const emptyForm = (): ApplicationFormValues => ({
  name: '',
  isConfidential: true,
  isFirstParty: false,
  redirectUris: '',
  scopes: [],
})

/**
 * State and actions of the application form, for both creation (`id` undefined) and edition.
 * In edition the application is loaded and the form is filled with it; saving goes to its detail page.
 * Creating a confidential client first exposes `created` (with its one-time secret) so the page can show it:
 * the navigation happens in `finishCreation()`, once the user has copied it.
 */
export function useApplicationForm(id: MaybeRefOrGetter<string | undefined>) {
  const router = useRouter()
  const { notify } = useToast()

  const applicationId = computed(() => toValue(id))
  const isEdit = computed(() => applicationId.value !== undefined)

  const form = ref<ApplicationFormValues>(emptyForm())
  const errors = ref<ApplicationFormErrors>({})
  /** API failure that does not belong to a single field (e.g. unknown scope, network down). */
  const submitError = ref('')
  const submitting = ref(false)

  const loading = ref(false)
  const loadError = ref('')
  const notFound = ref(false)

  /** Application just created with its one-time secret, waiting for `finishCreation()`. */
  const created = ref<{ application: Application; clientSecret: string } | null>(null)

  /** Scopes the loaded application already had: kept in the picker even when they are not in the catalogue. */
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

    const target = applicationId.value
    if (target === undefined) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const application = await api.applications.get(target)
      if (request !== latest) return
      form.value = {
        name: application.name,
        isConfidential: application.isConfidential,
        isFirstParty: application.isFirstParty,
        redirectUris: application.redirectUris.join('\n'),
        scopes: [...application.scopes],
      }
      loadedScopes.value = [...application.scopes]
    } catch (e) {
      if (request !== latest) return
      if (e instanceof ApiError && e.status === 404) notFound.value = true
      else loadError.value = errorMessage(e)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  watch(applicationId, load, { immediate: true })

  // Typing in a field clears its message.
  watch(
    () => form.value.name,
    () => (errors.value = { ...errors.value, name: undefined }),
  )
  watch(
    () => form.value.redirectUris,
    () => (errors.value = { ...errors.value, redirectUris: undefined }),
  )

  /** Mirrors the API rules (`CreateApplicationRequest`) so mistakes are caught before the request. */
  function validate(): boolean {
    const next: ApplicationFormErrors = {}

    const name = form.value.name.trim()
    if (!name) next.name = 'The name is required.'
    else if (name.length > APPLICATION_NAME_MAX)
      next.name = `The name must be ${APPLICATION_NAME_MAX} characters or fewer.`

    const uriError = redirectUrisError(parseRedirectUris(form.value.redirectUris))
    if (uriError) next.redirectUris = uriError

    errors.value = next
    return Object.keys(next).length === 0
  }

  async function submit() {
    if (submitting.value) return
    submitError.value = ''
    if (!validate()) return

    const body: UpdateApplicationRequest = {
      name: form.value.name.trim(),
      isFirstParty: form.value.isFirstParty,
      redirectUris: parseRedirectUris(form.value.redirectUris),
      scopes: [...form.value.scopes],
    }
    const target = applicationId.value

    submitting.value = true
    try {
      if (target) {
        const saved = await api.applications.update(target, body)
        notify('success', `Application "${saved.name}" updated.`)
        await router.push(APPLICATION_ROUTES.detail(saved.id))
        return
      }

      const { application, clientSecret } = await api.applications.create({
        ...body,
        isConfidential: form.value.isConfidential,
      })
      notify('success', `Application "${application.name}" created.`)
      if (clientSecret) created.value = { application, clientSecret }
      else await router.push(APPLICATION_ROUTES.detail(application.id))
    } catch (e) {
      // 400 from the API: a redirect URI or a scope it refused. Anything else goes in the form banner too.
      submitError.value = errorMessage(e)
    } finally {
      submitting.value = false
    }
  }

  /** Called once the one-time secret has been shown: goes to the new application's page. */
  async function finishCreation() {
    const application = created.value?.application
    created.value = null
    if (application) await router.push(APPLICATION_ROUTES.detail(application.id))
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
    created,
    reload: load,
    submit,
    finishCreation,
  }
}
