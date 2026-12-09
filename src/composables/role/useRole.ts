import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { ApiUser, Paged, Role } from '@/types'
import { ROLE_ROUTES } from '@/types/routes'
import { useDebounce } from '../useDebounce'
import { useToast } from '../useToast'

const API_PAGE_SIZE = 100
const ROLE_USERS_PER_PAGE = 10
const SEARCH_DELAY_MS = 300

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
  const roleUsers = ref<ApiUser[]>([])
  const roleUsersSearch = ref('')
  const debouncedRoleUsersSearch = useDebounce(roleUsersSearch, SEARCH_DELAY_MS)
  const roleUsersPage = ref(1)
  const assignedUserIds = ref<string[]>([])
  const roleUsersLoading = ref(false)
  const roleUsersError = ref('')
  const updatingUserId = ref<string | null>(null)
  const assignmentActions = ref<Record<string, 'added' | 'removed'>>({})
  const filteredRoleUsers = computed(() => {
    const term = debouncedRoleUsersSearch.value.trim().toLowerCase()
    if (!term) return roleUsers.value
    return roleUsers.value.filter((user) => user.email.toLowerCase().includes(term))
  })
  const roleUsersPageCount = computed(() => Math.max(1, Math.ceil(filteredRoleUsers.value.length / ROLE_USERS_PER_PAGE)))
  const pageRoleUsers = computed(() => {
    const start = (roleUsersPage.value - 1) * ROLE_USERS_PER_PAGE
    return filteredRoleUsers.value.slice(start, start + ROLE_USERS_PER_PAGE)
  })
  const roleUsersPaginationCount = computed(() => {
    const total = filteredRoleUsers.value.length
    if (total === 0) return '0 users shown'

    const start = (roleUsersPage.value - 1) * ROLE_USERS_PER_PAGE + 1
    const end = Math.min(roleUsersPage.value * ROLE_USERS_PER_PAGE, total)
    return `Showing ${start}–${end} of ${total} users`
  })

  watch(roleUsersSearch, () => {
    roleUsersPage.value = 1
  })
  watch(roleUsersPageCount, (count) => {
    if (roleUsersPage.value > count) roleUsersPage.value = count
  })

  // Only the latest request may update the screen (the id can change while a request is in flight).
  let latest = 0
  let latestUsers = 0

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

  async function loadRoleUsers() {
    const roleId = toValue(id)
    if (!roleId) return

    const request = ++latestUsers
    roleUsersLoading.value = true
    roleUsersError.value = ''
    try {
      const [firstPage, firstAssignedPage] = await Promise.all([
        api.users.list({ skip: 0, take: API_PAGE_SIZE }),
        api.userRoles.queryUsers(roleId, { skip: 0, take: API_PAGE_SIZE }),
      ])
      if (request !== latestUsers) return

      const allUsers = Array.isArray(firstPage) ? [...firstPage] : [...firstPage.items]
      const userRequests: Promise<Paged<ApiUser> | ApiUser[]>[] = []
      if (!Array.isArray(firstPage)) {
        const pageSize = Math.max(firstPage.take || API_PAGE_SIZE, 1)
        for (let skip = firstPage.skip + firstPage.items.length; skip < firstPage.total; skip += pageSize) {
          userRequests.push(api.users.list({ skip, take: pageSize }))
        }
      }

      const allAssignedUsers = [...firstAssignedPage.items]
      const assignedPageSize = Math.max(firstAssignedPage.take || API_PAGE_SIZE, 1)
      const assignedRequests: Promise<Paged<ApiUser>>[] = []
      for (
        let skip = firstAssignedPage.skip + firstAssignedPage.items.length;
        skip < firstAssignedPage.total;
        skip += assignedPageSize
      ) {
        assignedRequests.push(api.userRoles.queryUsers(roleId, { skip, take: assignedPageSize }))
      }

      const [userPages, assignedPages] = await Promise.all([
        Promise.all(userRequests),
        Promise.all(assignedRequests),
      ])
      if (request !== latestUsers) return
      userPages.forEach((page) => allUsers.push(...(Array.isArray(page) ? page : page.items)))
      assignedPages.forEach((page) => allAssignedUsers.push(...page.items))
      roleUsers.value = allUsers.sort((a, b) => a.email.localeCompare(b.email))
      assignedUserIds.value = [...new Set(allAssignedUsers.map((user) => user.id))]
    } catch (e) {
      if (request === latestUsers) roleUsersError.value = errorMessage(e)
    } finally {
      if (request === latestUsers) roleUsersLoading.value = false
    }
  }

  async function updateRoleAssignment(user: ApiUser, action: 'added' | 'removed') {
    const roleId = toValue(id)
    if (!roleId || updatingUserId.value) return
    const isAssigned = assignedUserIds.value.includes(user.id)
    if (action === 'added' && (user.isDisabled || isAssigned)) return
    if (action === 'removed' && !isAssigned) return

    updatingUserId.value = user.id
    try {
      if (action === 'added') await api.userRoles.assign(user.id, roleId)
      else await api.userRoles.remove(user.id, roleId)
      assignedUserIds.value = action === 'added'
        ? [...assignedUserIds.value, user.id]
        : assignedUserIds.value.filter((id) => id !== user.id)
      assignmentActions.value = { ...assignmentActions.value, [user.id]: action }
      notify('success', `${user.email} ${action} ${action === 'added' ? 'to' : 'from'} the role.`)
    } catch (e) {
      notify('error', errorMessage(e))
    } finally {
      updatingUserId.value = null
    }
  }

  function addUser(user: ApiUser) {
    return updateRoleAssignment(user, 'added')
  }

  function removeUser(user: ApiUser) {
    return updateRoleAssignment(user, 'removed')
  }

  function isUserAssigned(userId: string): boolean {
    return assignedUserIds.value.includes(userId)
  }

  // An empty id happens while the route is being left (its params are already gone): nothing to load then.
  watch(
    () => toValue(id),
    (value) => {
      if (value) {
        assignmentActions.value = {}
        assignedUserIds.value = []
        roleUsers.value = []
        roleUsersPage.value = 1
        void load()
        void loadRoleUsers()
      }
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
    roleUsers,
    roleUsersSearch,
    filteredRoleUsers,
    pageRoleUsers,
    roleUsersPage,
    roleUsersPageCount,
    roleUsersPaginationCount,
    roleUsersLoading,
    roleUsersError,
    updatingUserId,
    assignmentActions,
    isUserAssigned,
    loadRoleUsers,
    addUser,
    removeUser,
  }
}
