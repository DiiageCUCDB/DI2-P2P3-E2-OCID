import { computed, onMounted, ref, watch } from 'vue'
import { api, errorMessage } from '@/lib/api'
import { scopeOptionsFor } from '@/lib/data/scopes'
import type { ApiUser, Paged, UserAvatarTone, UserFormValues, UserViewModel } from '@/types'
import { useDebounce } from '../useDebounce'

const API_PAGE_SIZE = 100
const USERS_PER_PAGE = 10
const AVATAR_TONES: UserAvatarTone[] = ['sky', 'violet', 'amber', 'rose', 'emerald']

const emptyForm = (): UserFormValues => ({ email: '', isDisabled: false, scopes: [] })

function toViewModel(user: ApiUser, index: number): UserViewModel {
  const localPart = user.email.split('@')[0] ?? user.email
  const name = localPart.replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()

  return {
    ...user,
    name,
    initials: initials || (user.email[0] ?? '?').toUpperCase(),
    avatarTone: AVATAR_TONES[index % AVATAR_TONES.length]!,
  }
}

export function useUser() {
  const search = ref('')
  const debouncedSearch = useDebounce(search, 300)
  const users = ref<UserViewModel[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const page = ref(1)

  const modal = ref<'edit' | 'delete' | null>(null)
  const editing = ref<UserViewModel | null>(null)
  const toDelete = ref<UserViewModel | null>(null)

  const form = ref<UserFormValues>(emptyForm())
  const scopeOptions = computed(() => scopeOptionsFor(form.value.scopes))
  const formError = ref('')
  const apiError = ref('')

  const visible = computed(() => {
    const term = debouncedSearch.value.trim().toLowerCase()
    if (!term) return users.value

    return users.value.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(term),
    )
  })
  const pageCount = computed(() => Math.max(1, Math.ceil(visible.value.length / USERS_PER_PAGE)))
  const pageUsers = computed(() => {
    const start = (page.value - 1) * USERS_PER_PAGE
    return visible.value.slice(start, start + USERS_PER_PAGE)
  })
  const paginationCount = computed(() => {
    const total = visible.value.length
    if (total === 0) return '0 users shown'

    const start = (page.value - 1) * USERS_PER_PAGE + 1
    const end = Math.min(page.value * USERS_PER_PAGE, total)
    return `Showing ${start}–${end} of ${total} users`
  })

  watch(search, () => {
    page.value = 1
  })
  watch(pageCount, (count) => {
    if (page.value > count) page.value = count
  })

  let latestLoad = 0
  let latestEdit = 0

  /** Retrieves all users, loading the remaining API pages in parallel. */
  async function loadUsers(): Promise<void> {
    const requestId = ++latestLoad
    loading.value = true
    apiError.value = ''

    try {
      const firstPage = await api.users.list({ skip: 0, take: API_PAGE_SIZE })
      if (requestId !== latestLoad) return

      if (Array.isArray(firstPage)) {
        users.value = firstPage.map(toViewModel)
        return
      }

      const allItems = [...firstPage.items]
      const pageSize = Math.max(firstPage.take || API_PAGE_SIZE, 1)
      const requests: Promise<Paged<ApiUser> | ApiUser[]>[] = []

      for (let skip = firstPage.skip + firstPage.items.length; skip < firstPage.total; skip += pageSize) {
        requests.push(api.users.list({ skip, take: pageSize }))
      }

      const pages = await Promise.all(requests)
      if (requestId !== latestLoad) return

      pages.forEach((nextPage) => {
        allItems.push(...(Array.isArray(nextPage) ? nextPage : nextPage.items))
      })
      users.value = allItems.map(toViewModel)
    } catch (error) {
      if (requestId === latestLoad) apiError.value = errorMessage(error)
    } finally {
      if (requestId === latestLoad) loading.value = false
    }
  }

  /** Retrieves one user by its identifier. */
  async function getUserById(id: string): Promise<UserViewModel> {
    const user = await api.users.get(id)
    const index = users.value.findIndex((item) => item.id === id)
    return toViewModel(user, Math.max(index, 0))
  }

  function closeModal(): void {
    latestEdit++
    modal.value = null
    editing.value = null
    toDelete.value = null
    formError.value = ''
    apiError.value = ''
  }

  /** Opens the edit form with the selected user while refreshing its data. */
  async function openEdit(user: UserViewModel): Promise<void> {
    const requestId = ++latestEdit
    editing.value = user
    form.value = { email: user.email, isDisabled: user.isDisabled, scopes: [...user.scopes] }
    formError.value = ''
    apiError.value = ''
    modal.value = 'edit'

    try {
      const latestUser = await getUserById(user.id)
      if (requestId !== latestEdit || modal.value !== 'edit') return

      editing.value = latestUser
      const unchanged =
        form.value.email === user.email &&
        form.value.isDisabled === user.isDisabled &&
        form.value.scopes.length === user.scopes.length &&
        form.value.scopes.every((scope, index) => scope === user.scopes[index])
      if (unchanged) {
        form.value = {
          email: latestUser.email,
          isDisabled: latestUser.isDisabled,
          scopes: [...latestUser.scopes],
        }
      }
    } catch (error) {
      if (requestId === latestEdit) apiError.value = errorMessage(error)
    }
  }

  function askDelete(user: UserViewModel): void {
    latestEdit++
    toDelete.value = user
    apiError.value = ''
    modal.value = 'delete'
  }

  /** Saves the user's editable fields. */
  async function saveUser(event?: Event): Promise<void> {
    event?.preventDefault()
    if (saving.value) return

    formError.value = ''
    apiError.value = ''

    const email = form.value.email.trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formError.value = 'Enter a valid email address.'
      return
    }

    saving.value = true
    try {
      const user = editing.value
      if (!user) return
      await api.users.update(user.id, {
        email,
        isDisabled: form.value.isDisabled,
        scopes: [...form.value.scopes],
      })

      await loadUsers()
      if (!apiError.value) closeModal()
    } catch (error) {
      apiError.value = errorMessage(error)
    } finally {
      saving.value = false
    }
  }

  /** Deletes the selected user. */
  async function confirmDelete(): Promise<void> {
    const user = toDelete.value
    if (!user || saving.value) return

    saving.value = true
    apiError.value = ''
    try {
      await api.users.remove(user.id)
      users.value = users.value.filter((item) => item.id !== user.id)
      closeModal()
    } catch (error) {
      apiError.value = errorMessage(error)
    } finally {
      saving.value = false
    }
  }

  onMounted(() => void loadUsers())

  return {
    search,
    visible,
    pageUsers,
    page,
    pageCount,
    paginationCount,
    users,
    loading,
    saving,
    modal,
    closeModal,
    editing,
    toDelete,
    form,
    scopeOptions,
    formError,
    apiError,
    loadUsers,
    getUserById,
    openEdit,
    askDelete,
    confirmDelete,
    saveUser,
  }
}