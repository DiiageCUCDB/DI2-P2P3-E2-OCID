<script setup lang="ts">
import { Eye, Pencil, Plus, Search, Trash2 } from '@lucide/vue'
import {
  AlertBanner,
  ConfirmModal,
  LoadingState,
  PageIntro,
  ScopeChips,
  StatusBadge,
  TablePagination,
} from '@/components/ui'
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
          <button type="button" class="applications-view__retry" @click="reload">Try again</button>
        </template>
      </AlertBanner>
    </div>

    <div
      class="applications-view__scroll"
      :class="{ 'applications-view__scroll--busy': loading && applications.length > 0 }"
      :aria-busy="loading"
    >
      <table class="applications-view__table" data-testid="applications-table">
        <thead class="applications-view__head">
          <tr>
            <th class="applications-view__th">Application</th>
            <th class="applications-view__th">Type</th>
            <th class="applications-view__th">Scopes</th>
            <th class="applications-view__th applications-view__th--end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="application in applications"
            :key="application.id"
            class="applications-view__row"
            data-testid="application-row"
          >
            <td class="applications-view__cell applications-view__cell--application">
              <RouterLink
                :to="APPLICATION_ROUTES.detail(application.id)"
                class="applications-view__name"
              >
                {{ application.name }}
              </RouterLink>
              <div class="applications-view__client-id">{{ application.clientId }}</div>
            </td>
            <td class="applications-view__cell">
              <div class="applications-view__type">
                <StatusBadge :muted="!application.isConfidential">
                  {{ application.isConfidential ? 'Confidential' : 'Public' }}
                </StatusBadge>
                <StatusBadge v-if="application.isFirstParty" muted>First-party</StatusBadge>
              </div>
            </td>
            <td class="applications-view__cell">
              <ScopeChips :scopes="application.scopes" />
            </td>
            <td class="applications-view__cell">
              <div class="applications-view__actions">
                <RouterLink
                  :to="APPLICATION_ROUTES.detail(application.id)"
                  title="View"
                  :aria-label="`View ${application.name}`"
                  class="applications-view__action"
                >
                  <Eye :size="17" />
                </RouterLink>
                <RouterLink
                  :to="APPLICATION_ROUTES.edit(application.id)"
                  title="Edit"
                  :aria-label="`Edit ${application.name}`"
                  class="applications-view__action"
                >
                  <Pencil :size="17" />
                </RouterLink>
                <button
                  type="button"
                  title="Delete"
                  :aria-label="`Delete ${application.name}`"
                  class="applications-view__action applications-view__action--danger"
                  @click="askDelete(application)"
                >
                  <Trash2 :size="17" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="applications.length === 0 && loading">
            <td colspan="4"><LoadingState label="Loading applications…" /></td>
          </tr>
          <tr v-else-if="applications.length === 0 && !error">
            <td colspan="4" class="applications-view__empty" data-testid="empty">
              <template v-if="searching">No application matches your search.</template>
              <template v-else>
                No applications yet.
                <RouterLink :to="APPLICATION_ROUTES.create" class="applications-view__link">
                  Register the first one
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
