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
  StatusBadge,
  TablePagination,
} from '@/components/ui'
import ScopeChips from '@/components/scopes/ScopeChips/ScopeChips.vue'
import { useApplications } from '@/composables/application/useApplications'
import { APPLICATION_ROUTES } from '@/types/routes'

const {
  applications,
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
} = useApplications()
const columns: TableColumn[] = [
  { key: 'application', label: 'Application' },
  { key: 'type', label: 'Type' },
  { key: 'scopes', label: 'Scopes' },
  { key: 'actions', label: 'Actions', align: 'end' },
]
</script>

<template>
  <PageIntro page="applications">
    <template #action>
      <RouterLink
        :to="APPLICATION_ROUTES.create"
        class="applications-view__create"
        data-testid="new-application"
      >
        <Plus :size="18" /> New application
      </RouterLink>
    </template>
  </PageIntro>

  <section class="applications-view__card">
    <div class="applications-view__toolbar">
      <div class="applications-view__search">
        <Search :size="18" class="applications-view__search-icon" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          placeholder="Search by name or client ID..."
          aria-label="Search applications"
          class="applications-view__search-input"
          data-testid="search"
        />
      </div>
    </div>

    <div v-if="error" class="applications-view__feedback">
      <AlertBanner>
        {{ error }}
        <template #action>
          <BaseButton variant="secondary" @click="reload">Try again</BaseButton>
        </template>
      </AlertBanner>
    </div>

    <div
      class="applications-view__scroll"
      :class="{ 'applications-view__scroll--busy': loading && applications.length > 0 }"
      :aria-busy="loading"
    >
      <BaseTable
        :columns="columns"
        :rows="applications"
        row-testid="application-row"
        data-testid="applications-table"
      >
        <template #application="{ row: application }">
          <RouterLink
            :to="APPLICATION_ROUTES.detail(application.id)"
            class="applications-view__name"
          >
            {{ application.name }}
          </RouterLink>
          <div class="applications-view__client-id">{{ application.clientId }}</div>
        </template>
        <template #type="{ row: application }">
          <div class="applications-view__type">
            <StatusBadge :muted="!application.isConfidential">
              {{ application.isConfidential ? 'Confidential' : 'Public' }}
            </StatusBadge>
            <StatusBadge v-if="application.isFirstParty" muted>First-party</StatusBadge>
          </div>
        </template>
        <template #scopes="{ row: application }">
          <ScopeChips :scopes="application.scopes" />
        </template>
        <template #actions="{ row: application }">
          <div class="table-actions">
            <RouterLink
              :to="APPLICATION_ROUTES.detail(application.id)"
              title="View"
              :aria-label="`View ${application.name}`"
              class="table-action"
            >
              <Eye :size="17" />
            </RouterLink>
            <RouterLink
              :to="APPLICATION_ROUTES.edit(application.id)"
              title="Edit"
              :aria-label="`Edit ${application.name}`"
              class="table-action"
            >
              <Pencil :size="17" />
            </RouterLink>
            <button
              type="button"
              title="Delete"
              :aria-label="`Delete ${application.name}`"
              class="table-action table-action--danger"
              @click="askDelete(application)"
            >
              <Trash2 :size="17" />
            </button>
          </div>
        </template>
        <template #empty>
          <div v-if="applications.length === 0 && loading">
            <LoadingState label="Loading applications…" />
          </div>
          <div
            v-else-if="applications.length === 0 && !error"
            class="applications-view__empty"
            data-testid="empty"
          >
            <template v-if="searching">No application matches your search.</template>
            <template v-else>
              No applications yet.
              <RouterLink :to="APPLICATION_ROUTES.create" class="applications-view__link">
                Register the first one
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
    title="Delete application?"
    :confirm-label="deleting ? 'Deleting…' : 'Delete'"
    @confirm="confirmDelete"
    @cancel="cancelDelete"
  >
    <template #icon><Trash2 :size="20" /></template>
    This will permanently delete the application
    <strong class="applications-view__strong">{{ toDelete.name }}</strong
    >. Its tokens are revoked and users can no longer sign in through it.
  </ConfirmModal>
</template>

<style scoped lang="scss" src="./ApplicationsView.style.scss"></style>
