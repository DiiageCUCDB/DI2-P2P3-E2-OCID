<script setup lang="ts">
import { Pencil, Plus, Search, Trash2 } from '@lucide/vue'
import { AlertBanner, ConfirmModal, PageIntro, TablePagination, UserFormModal } from '@/components/ui'
import { useUser } from '@/composables/user/useUser'

const {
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
  formError,
  apiError,
  openCreate,
  openEdit,
  askDelete,
  confirmDelete,
  saveUser,
} = useUser()

/**
 * Formats a date returned by the API.
 */
const formatDate = (date: string): string => {
  if (!date) return '—'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return '—'

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}
</script>

<template>
  <div class="users-view">
    <PageIntro page="users">
      <template #action>
        <button type="button" class="users-view__primary-button" @click="openCreate">
          <Plus :size="18" />
          New user
        </button>
      </template>
    </PageIntro>

    <AlertBanner v-if="apiError && !modal">{{ apiError }}</AlertBanner>

    <section class="users-view__section">
      <div class="users-view__stack">
        <div class="users-view__field">
          <Search class="users-view__icon" :size="18" />

          <input
            v-model="search"
            type="search"
            placeholder="Search users..."
            aria-label="Search users"
            class="users-view__input"
          />
        </div>
      </div>

      <div class="users-view__scroll">
        <table class="users-view__table">
          <thead class="users-view__head">
            <tr>
              <th class="users-view__head-cell">User</th>
              <th class="users-view__head-cell-2">Role</th>
              <th class="users-view__head-cell-3">Created</th>
              <th class="users-view__head-cell-4">Actions</th>
            </tr>
          </thead>

          <tbody class="users-view__body">
            <tr v-if="loading">
              <td colspan="4" class="users-view__message">Loading users...</td>
            </tr>

            <tr v-else-if="apiError && users.length === 0">
              <td colspan="4" class="users-view__message users-view__message--error">
                Unable to load users.
              </td>
            </tr>

            <tr v-else-if="visible.length === 0">
              <td colspan="4" class="users-view__message">No users found.</td>
            </tr>

            <tr v-for="u in pageUsers" :key="u.id" class="users-view__row" data-testid="user-row">
              <td class="users-view__cell">
                <div class="users-view__row-2">
                  <span class="users-view__icon-box" :class="`users-view__tone--${u.avatarTone}`">
                    {{ u.initials }}
                  </span>

                  <div>
                    <div class="users-view__text">
                      {{ u.name }}
                    </div>

                    <div class="users-view__hint">
                      {{ u.email }}
                    </div>
                  </div>
                </div>
              </td>

              <td class="users-view__cell-2">
                <div class="users-view__row-3">
                  <span class="users-view__card">
                    {{ u.isOverlord ? 'Administrator' : 'Standard user' }}
                  </span>
                </div>
              </td>

              <td class="users-view__cell-3">
                {{ formatDate(u.createdAt) }}
              </td>

              <td class="users-view__cell-4">
                <div class="users-view__row-4">
                  <button
                    type="button"
                    title="Edit"
                    :aria-label="`Edit ${u.name}`"
                    class="users-view__icon-button"
                    @click="openEdit(u)"
                  >
                    <Pencil :size="17" />
                  </button>

                  <button
                    type="button"
                    title="Delete"
                    :aria-label="`Delete ${u.name}`"
                    class="users-view__icon-button-2"
                    @click="askDelete(u)"
                  >
                    <Trash2 :size="17" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <TablePagination
        v-model:page="page"
        :count="paginationCount"
        :page-count="pageCount"
      />
    </section>
  </div>

  <UserFormModal
    v-if="modal === 'create'"
    v-model:form="form"
    :editing="!!editing"
    :form-error="formError"
    :api-error="apiError"
    :saving="saving"
    @submit="saveUser"
    @close="closeModal"
  />

  <ConfirmModal
    v-if="modal === 'delete'"
    title="Delete user?"
    confirm-label="Delete"
    :confirm-disabled="saving"
    @confirm="confirmDelete"
    @cancel="closeModal"
  >
    <template #icon>
      <Trash2 :size="20" />
    </template>

    This action will permanently remove access for
    <strong class="users-view__strong"> {{ toDelete?.name }} </strong>. This cannot be undone.
    <br v-if="apiError" />
    <span v-if="apiError" class="users-view__modal-error" role="alert">{{ apiError }}</span>
  </ConfirmModal>
</template>

<style scoped lang="scss" src="./UserView.style.scss"></style>
