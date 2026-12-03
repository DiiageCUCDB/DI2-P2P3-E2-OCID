<script setup lang="ts">
import { Eye, Pencil, Plus, Search, Trash2 } from '@lucide/vue'
import {
  AlertBanner,
  ConfirmModal,
  LoadingState,
  PageIntro,
  ScopeChips,
  TablePagination,
} from '@/components/ui'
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
          <button type="button" class="roles-view__retry" @click="reload">Try again</button>
        </template>
      </AlertBanner>
    </div>

    <div
      class="roles-view__scroll"
      :class="{ 'roles-view__scroll--busy': loading && roles.length > 0 }"
      :aria-busy="loading"
    >
      <table class="roles-view__table" data-testid="roles-table">
        <thead class="roles-view__head">
          <tr>
            <th class="roles-view__th">Role</th>
            <th class="roles-view__th">Scopes</th>
            <th class="roles-view__th roles-view__th--end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="role in roles" :key="role.id" class="roles-view__row" data-testid="role-row">
            <td class="roles-view__cell roles-view__cell--role">
              <RouterLink :to="ROLE_ROUTES.detail(role.id)" class="roles-view__name">
                {{ role.name }}
              </RouterLink>
              <div class="roles-view__description">{{ role.description ?? 'No description' }}</div>
            </td>
            <td class="roles-view__cell">
              <ScopeChips :scopes="role.scopes" />
            </td>
            <td class="roles-view__cell">
              <div class="roles-view__actions">
                <RouterLink
                  :to="ROLE_ROUTES.detail(role.id)"
                  title="View"
                  :aria-label="`View ${role.name}`"
                  class="roles-view__action"
                >
                  <Eye :size="17" />
                </RouterLink>
                <RouterLink
                  :to="ROLE_ROUTES.edit(role.id)"
                  title="Edit"
                  :aria-label="`Edit ${role.name}`"
                  class="roles-view__action"
                >
                  <Pencil :size="17" />
                </RouterLink>
                <button
                  type="button"
                  title="Delete"
                  :aria-label="`Delete ${role.name}`"
                  class="roles-view__action roles-view__action--danger"
                  @click="askDelete(role)"
                >
                  <Trash2 :size="17" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="roles.length === 0 && loading">
            <td colspan="3"><LoadingState label="Loading roles…" /></td>
          </tr>
          <tr v-else-if="roles.length === 0 && !error">
            <td colspan="3" class="roles-view__empty" data-testid="empty">
              <template v-if="searching">No role matches your search.</template>
              <template v-else>
                No roles yet.
                <RouterLink :to="ROLE_ROUTES.create" class="roles-view__link">
                  Create the first one
                </RouterLink>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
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
