import {
  emptyForm,
  request,
  toViewModel,
  type UserFormValues,
  type UserViewModel,
} from '@/utils/userUtils'
import type { Paged } from '@/types'
import type { ApiUser } from '@/types/user'
import { computed, onMounted, ref } from 'vue'

const API_BASE_URL = import.meta.env.VITE_API_URL;
const USERS_ENDPOINT = `${API_BASE_URL}/api/users`;
const PAGE_SIZE = 100;

export function useUser() {
  const search = ref('')
  const users = ref<UserViewModel[]>([])
  const loading = ref(false)
  const saving = ref(false)

  const modal = ref<'create' | 'delete' | null>(null)
  const editing = ref<UserViewModel | null>(null)
  const toDelete = ref<UserViewModel | null>(null)

  const form = ref<UserFormValues>(emptyForm())
  const formError = ref('')
  const apiError = ref('')

  const visible = computed(() => {
    const term = search.value.trim().toLocaleLowerCase()

    if (!term) return users.value

    return users.value.filter((user) =>
      `${user.name} ${user.email}`.toLocaleLowerCase().includes(term),
    )
  })

  /**
   * Retrieves all users, loading the remaining pages in parallel.
   */
  async function loadUsers(): Promise<void> {
    loading.value = true
    apiError.value = ''

    try {
      const firstPage = await request<Paged<ApiUser> | ApiUser[]>(
        `${USERS_ENDPOINT}?skip=0&take=${PAGE_SIZE}`,
        { method: 'QUERY' },
      )

      if (Array.isArray(firstPage)) {
        users.value = firstPage.map((user, index) =>
          toViewModel(user, index),
        )
        return
      }

      const allItems = [...firstPage.items]

      const requests: Promise<Paged<ApiUser>>[] = []

      for (
        let skip = PAGE_SIZE;
        skip < firstPage.total;
        skip += PAGE_SIZE
      ) {
        requests.push(
          request<Paged<ApiUser>>(
            `${USERS_ENDPOINT}?skip=${skip}&take=${PAGE_SIZE}`,
            { method: 'QUERY' },
          ),
        )
      }

      const pages = await Promise.all(requests)

      pages.forEach((page) => allItems.push(...page.items))

      users.value = allItems.map((user, index) =>
        toViewModel(user, index),
      )
    } catch (error) {
      apiError.value =
        error instanceof Error ? error.message : 'Unable to load users.'
    } finally {
      loading.value = false
    }
  }

  /**
   * Retrieves one user by its identifier.
   */
  async function getUserById(id: string): Promise<UserViewModel> {
    const user = await request<ApiUser>(
      `${USERS_ENDPOINT}/${encodeURIComponent(id)}`,
      { method: 'GET' },
    )

    const index = users.value.findIndex((item) => item.id === id)

    return toViewModel(user, Math.max(index, 0))
  }

  function closeModal(): void {
    modal.value = null
    formError.value = ''
    apiError.value = ''
  }

  function resetForm(): void {
    form.value = emptyForm()
    formError.value = ''
    apiError.value = ''
  }

  function openCreate(): void {
    editing.value = null
    resetForm()
    modal.value = 'create'
  }

  /**
   * Loads the latest user data before opening the edit form.
   */
  async function openEdit(user: UserViewModel): Promise<void> {
    editing.value = user
    resetForm()
    modal.value = 'create'

    try {
      const latestUser = await getUserById(user.id)

      editing.value = latestUser
      form.value = {
        email: latestUser.email,
        password: '',
        isOverlord: latestUser.isOverlord,
      }
    } catch (error) {
      apiError.value =
        error instanceof Error ? error.message : 'Unable to load user.'
    }
  }

  function askDelete(user: UserViewModel): void {
    toDelete.value = user
    apiError.value = ''
    modal.value = 'delete'
  }

  /**
   * Creates or updates a user depending on the current form mode.
   */
  async function saveUser(event?: Event): Promise<void> {
    event?.preventDefault()

    formError.value = ''
    apiError.value = ''

    const email = form.value.email.trim()
    const password = form.value.password

    if (!email) {
      formError.value = 'Email is required.'
      return
    }

    if (!editing.value && !password.trim()) {
      formError.value = 'Password is required.'
      return
    }

    saving.value = true

    try {
      if (editing.value) {
        const payload = {
          email,
          isOverlord: form.value.isOverlord,
        }

        await request<void>(
          `${USERS_ENDPOINT}/${encodeURIComponent(editing.value.id)}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          },
        )
      } else {
        const payload = {
          email,
          password,
          isOverlord: form.value.isOverlord,
        }

        await request<void>(USERS_ENDPOINT, {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }

      await loadUsers()
      closeModal()
    } catch (error) {
      apiError.value =
        error instanceof Error ? error.message : 'Unable to save the user.'
    } finally {
      saving.value = false
    }
  }

  /**
   * Deletes the selected user.
   */
  async function confirmDelete(): Promise<void> {
    if (!toDelete.value) return

    saving.value = true
    apiError.value = ''

    try {
      await request<void>(
        `${USERS_ENDPOINT}/${encodeURIComponent(toDelete.value.id)}`,
        { method: 'DELETE' },
      )

      users.value = users.value.filter(
        (user) => user.id !== toDelete.value?.id,
      )

      toDelete.value = null
      closeModal()
    } catch (error) {
      apiError.value =
        error instanceof Error ? error.message : 'Unable to delete the user.'
    } finally {
      saving.value = false
    }
  }

  onMounted(loadUsers)

  return {
    search,
    visible,
    users,
    loading,
    saving,
    modal,
    closeModal,
    editing,
    toDelete,
    form,
    formError,
    apiError,
    loadUsers,
    getUserById,
    openCreate,
    openEdit,
    askDelete,
    confirmDelete,
    saveUser,
  }
}