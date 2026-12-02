<script setup lang="ts">
import { Pencil, Trash2 } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { AlertBanner, BackLink, ConfirmModal, LoadingState, PageIntro } from '@/components/ui'
import { useRole } from '@/composables/role/useRole'
import { describeScope } from '@/lib/data/scopes'
import { ROLE_ROUTES } from '@/types/routes'

const route = useRoute()
const id = computed(() => String(route.params.id ?? ''))

const {
  role,
  loading,
  error,
  notFound,
  reload,
  confirmingDelete,
  deleting,
  askDelete,
  cancelDelete,
  confirmDelete,
} = useRole(id)
</script>

<template>
  <BackLink :to="ROLE_ROUTES.list">Back to roles</BackLink>

  <LoadingState v-if="loading" label="Loading role…" />

  <section
    v-else-if="notFound"
    class="role-detail__card role-detail__card--empty"
    data-testid="not-found"
  >
    <h1 class="role-detail__empty-title">Role not found</h1>
    <p class="role-detail__empty-text">It may have been deleted.</p>
    <RouterLink :to="ROLE_ROUTES.list" class="role-detail__button">Back to roles</RouterLink>
  </section>

  <AlertBanner v-else-if="error">
    {{ error }}
    <template #action>
      <button type="button" class="role-detail__retry" @click="reload">Try again</button>
    </template>
  </AlertBanner>

  <template v-else-if="role">
    <PageIntro page="roles" :title="role.name" :description="role.description ?? 'No description'">
      <template #action>
        <div class="role-detail__actions">
          <RouterLink
            :to="ROLE_ROUTES.edit(role.id)"
            class="role-detail__button"
            data-testid="edit"
          >
            <Pencil :size="16" /> Edit
          </RouterLink>
          <button
            type="button"
            class="role-detail__button role-detail__button--danger"
            data-testid="delete"
            @click="askDelete"
          >
            <Trash2 :size="16" /> Delete
          </button>
        </div>
      </template>
    </PageIntro>

    <section class="role-detail__card">
      <header class="role-detail__header">
        <h2 class="role-detail__heading">Scopes</h2>
        <span class="role-detail__count">{{ role.scopes.length }} granted</span>
      </header>
      <ul v-if="role.scopes.length" class="role-detail__list" data-testid="scopes">
        <li v-for="scope in role.scopes" :key="scope" class="role-detail__item">
          <span class="role-detail__scope">{{ scope }}</span>
          <span class="role-detail__scope-text">{{ describeScope(scope).description }}</span>
        </li>
      </ul>
      <p v-else class="role-detail__none">This role grants no scope.</p>
    </section>

    <ConfirmModal
      v-if="confirmingDelete"
      title="Delete role?"
      :confirm-label="deleting ? 'Deleting…' : 'Delete'"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    >
      <template #icon><Trash2 :size="20" /></template>
      This will permanently delete the role
      <strong class="role-detail__strong">{{ role.name }}</strong
      >. A role that is still assigned to users cannot be deleted.
    </ConfirmModal>
  </template>
</template>

<style scoped lang="scss" src="./RoleDetailView.style.scss"></style>
