<script setup lang="ts">
import BaseTable from '@/components/ui/BaseTable/BaseTable.vue'
import type { TableColumn } from '@/types/table'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import { Eye, Pencil, Plus, Search, Trash2 } from '@lucide/vue'
import {
  AlertBanner,
  ConfirmModal,
  LoadingState,
  PageIntro,
  TablePagination,
} from '@/components/ui'
import ScopeChips from '@/components/scopes/ScopeChips/ScopeChips.vue'
import { useRoles } from '@/composables/role/useRoles'
import { ROLE_ROUTES } from '@/types/routes'

const {
  roles,
  search,
  page,
  pageCount,
  loading,
  error,
  searching,
  countLabel,
  toDelete,
  deleting,
  reload,
  askDelete,
  cancelDelete,
  confirmDelete,
} = useRoles()
const columns: TableColumn[] = [
  { key: 'role', label: 'Role' },
  { key: 'scopes', label: 'Scopes' },
  { key: 'actions', label: 'Actions', align: 'end' },
]
</script>

<template>
  <PageIntro page="roles">
    <template #action>
      <RouterLink :to="ROLE_ROUTES.create" class="roles-view__create" data-testid="new-role">
        <Plus :size="18" /> New role
      </RouterLink>
    </template>
  </PageIntro>

  <section class="roles-view__card">
    <div class="roles-view__toolbar">
      <div class="roles-view__search">
        <Search :size="18" class="roles-view__search-icon" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          placeholder="Search roles..."
          aria-label="Search roles"
          class="roles-view__search-input"
          data-testid="search"
        />
      </div>
    </div>

    <div v-if="error" class="roles-view__feedback">
      <AlertBanner>
        {{ error }}
        <template #action>
          <BaseButton variant="secondary" @click="reload">Try again</BaseButton>
        </template>
      </AlertBanner>
    </div>

    <div
      class="roles-view__scroll"
      :class="{ 'roles-view__scroll--busy': loading && roles.length > 0 }"
      :aria-busy="loading"
    >
      <BaseTable :columns="columns" :rows="roles" row-testid="role-row" data-testid="roles-table">
        <template #role="{ row: role }">
          <RouterLink :to="ROLE_ROUTES.detail(role.id)" class="roles-view__name">
            {{ role.name }}
          </RouterLink>
          <div class="roles-view__description">{{ role.description ?? 'No description' }}</div>
        </template>
        <template #scopes="{ row: role }">
          <ScopeChips :scopes="role.scopes" />
        </template>
        <template #actions="{ row: role }">
          <div class="table-actions">
            <RouterLink
              :to="ROLE_ROUTES.detail(role.id)"
              title="View"
              :aria-label="`View ${role.name}`"
              class="table-action"
            >
              <Eye :size="17" />
            </RouterLink>
            <RouterLink
              :to="ROLE_ROUTES.edit(role.id)"
              title="Edit"
              :aria-label="`Edit ${role.name}`"
              class="table-action"
            >
              <Pencil :size="17" />
            </RouterLink>
            <button
              type="button"
              title="Delete"
              :aria-label="`Delete ${role.name}`"
              class="table-action table-action--danger"
              @click="askDelete(role)"
            >
              <Trash2 :size="17" />
            </button>
          </div>
        </template>
        <template #empty>
          <div v-if="roles.length === 0 && loading"><LoadingState label="Loading roles…" /></div>
          <div
            v-else-if="roles.length === 0 && !error"
            class="roles-view__empty"
            data-testid="empty"
          >
            <template v-if="searching">No role matches your search.</template>
            <template v-else>
              No roles yet.
              <RouterLink :to="ROLE_ROUTES.create" class="roles-view__link">
                Create the first one
              </RouterLink>
            </template>
          </div>
        </template>
      </BaseTable>
    </div>

    <TablePagination v-model:page="page" :page-count="pageCount" :count="countLabel" />
  </section>

  <ConfirmModal
    v-if="toDelete"
    title="Delete role?"
    :confirm-label="deleting ? 'Deleting…' : 'Delete'"
    @confirm="confirmDelete"
    @cancel="cancelDelete"
  >
    <template #icon><Trash2 :size="20" /></template>
    This will permanently delete the role
    <strong class="roles-view__strong">{{ toDelete.name }}</strong
    >. A role that is still assigned to users cannot be deleted.
  </ConfirmModal>
</template>

<style scoped lang="scss" src="./RolesView.style.scss"></style>
