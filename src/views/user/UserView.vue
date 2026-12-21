<script setup lang="ts">
import BaseTable from '@/components/ui/BaseTable/BaseTable.vue'
import type { TableColumn } from '@/types/table'
import { Pencil, Search, Trash2 } from '@lucide/vue'
import { AlertBanner, ConfirmModal, PageIntro, TablePagination } from '@/components/ui'
import UserFormModal from '@/components/users/UserFormModal.vue'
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
  toDelete,
  form,
  formError,
  apiError,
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
const columns: TableColumn[] = [
  { key: 'user', label: 'User' },
  { key: 'status', label: 'Account status' },
  { key: 'created', label: 'Created' },
  { key: 'actions', label: 'Actions', align: 'end' },
]
</script>

<template>
  <div class="users-view">
    <PageIntro page="users" />

    <AlertBanner v-if="apiError && !modal">{{ apiError }}</AlertBanner>

    <section class="users-view__panel">
      <div class="users-view__toolbar">
        <div class="users-view__search">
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
        <BaseTable :columns="columns" :rows="pageUsers" row-testid="user-row">
          <template #user="{ row: u }">
            <div class="users-view__identity">
              <span class="users-view__avatar" :class="`users-view__tone--${u.avatarTone}`">
                {{ u.initials }}
              </span>

              <div>
                <div class="users-view__name">
                  {{ u.name }}
                </div>

                <div class="users-view__email">
                  {{ u.email }}
                </div>
              </div>
            </div>
          </template>
          <template #status="{ row: u }">
            <div class="users-view__status-group">
              <span class="users-view__status">
                {{ u.isDisabled ? 'Disabled' : 'Active' }}
              </span>
            </div>
          </template>
          <template #created="{ row: u }">
            {{ formatDate(u.createdAt) }}
          </template>
          <template #actions="{ row: u }">
            <div class="table-actions">
              <button
                type="button"
                title="Edit"
                :aria-label="`Edit ${u.name}`"
                class="table-action"
                @click="openEdit(u)"
              >
                <Pencil :size="17" />
              </button>

              <button
                type="button"
                title="Delete"
                :aria-label="`Delete ${u.name}`"
                class="table-action table-action--danger"
                @click="askDelete(u)"
              >
                <Trash2 :size="17" />
              </button>
            </div>
          </template>
          <template #empty>
            <div v-if="loading" class="users-view__message">Loading users...</div>
            <div
              v-else-if="apiError && users.length === 0"
              class="users-view__message users-view__message--error"
            >
              Unable to load users.
            </div>
            <div v-else-if="visible.length === 0" class="users-view__message">
              No users found.
            </div></template
          >
        </BaseTable>
      </div>

      <TablePagination v-model:page="page" :count="paginationCount" :page-count="pageCount" />
    </section>
  </div>

  <UserFormModal
    v-if="modal === 'edit'"
    v-model:form="form"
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
  </ConfirmModal>
</template>

<style scoped lang="scss" src="./UserView.style.scss"></style>
