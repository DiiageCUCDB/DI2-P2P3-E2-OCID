<script setup lang="ts">
import { KeyRound, Pencil, Trash2 } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertBanner,
  BackLink,
  ClientSecretModal,
  ConfirmModal,
  LoadingState,
  PageIntro,
  StatusBadge,
} from '@/components/ui'
import { useApplication } from '@/composables/application/useApplication'
import { describeScope } from '@/lib/data/scopes'
import { APPLICATION_ROUTES } from '@/types/routes'

const route = useRoute()
const id = computed(() => String(route.params.id ?? ''))

const {
  application,
  loading,
  error,
  notFound,
  reload,
  confirmingDelete,
  deleting,
  askDelete,
  cancelDelete,
  confirmDelete,
  confirmingRegenerate,
  regenerating,
  newSecret,
  askRegenerate,
  cancelRegenerate,
  confirmRegenerate,
  dismissSecret,
} = useApplication(id)

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })
const formatDate = (value: string) => dateFormat.format(new Date(value))
</script>

<template>
  <BackLink :to="APPLICATION_ROUTES.list">Back to applications</BackLink>

  <LoadingState v-if="loading" label="Loading application…" />

  <section
    v-else-if="notFound"
    class="application-detail__card application-detail__card--empty"
    data-testid="not-found"
  >
    <h1 class="application-detail__empty-title">Application not found</h1>
    <p class="application-detail__empty-text">It may have been deleted.</p>
    <RouterLink :to="APPLICATION_ROUTES.list" class="application-detail__button">
      Back to applications
    </RouterLink>
  </section>

  <AlertBanner v-else-if="error">
    {{ error }}
    <template #action>
      <button type="button" class="application-detail__retry" @click="reload">Try again</button>
    </template>
  </AlertBanner>

  <template v-else-if="application">
    <PageIntro
      page="applications"
      :title="application.name"
      :description="
        application.isConfidential
          ? 'Confidential client: authenticates with its client secret.'
          : 'Public client: no secret, signs in with PKCE.'
      "
    >
      <template #action>
        <div class="application-detail__actions">
          <RouterLink
            :to="APPLICATION_ROUTES.edit(application.id)"
            class="application-detail__button"
            data-testid="edit"
          >
            <Pencil :size="16" /> Edit
          </RouterLink>
          <button
            v-if="application.isConfidential"
            type="button"
            class="application-detail__button"
            data-testid="regenerate-secret"
            @click="askRegenerate"
          >
            <KeyRound :size="16" /> Regenerate secret
          </button>
          <button
            type="button"
            class="application-detail__button application-detail__button--danger"
            data-testid="delete"
            @click="askDelete"
          >
            <Trash2 :size="16" /> Delete
          </button>
        </div>
      </template>
    </PageIntro>

    <div class="application-detail__sections">
      <section class="application-detail__card">
        <header class="application-detail__header">
          <h2 class="application-detail__heading">Client</h2>
        </header>
        <dl class="application-detail__facts">
          <div class="application-detail__fact-value--wide">
            <dt class="application-detail__fact-label">Client ID</dt>
            <dd class="application-detail__fact-value">
              <code class="application-detail__code" data-testid="client-id">{{
                application.clientId
              }}</code>
            </dd>
          </div>
          <div>
            <dt class="application-detail__fact-label">Type</dt>
            <dd class="application-detail__fact-value">
              <StatusBadge :muted="!application.isConfidential">
                {{ application.isConfidential ? 'Confidential' : 'Public (PKCE)' }}
              </StatusBadge>
            </dd>
          </div>
          <div>
            <dt class="application-detail__fact-label">Consent</dt>
            <dd class="application-detail__fact-value">
              {{ application.isFirstParty ? 'First-party, no consent screen' : 'Asked to users' }}
            </dd>
          </div>
          <div>
            <dt class="application-detail__fact-label">Created</dt>
            <dd class="application-detail__fact-value">{{ formatDate(application.createdAt) }}</dd>
          </div>
          <div>
            <dt class="application-detail__fact-label">Last updated</dt>
            <dd class="application-detail__fact-value">{{ formatDate(application.updatedAt) }}</dd>
          </div>
        </dl>
      </section>

      <section class="application-detail__card">
        <header class="application-detail__header">
          <h2 class="application-detail__heading">Redirect URIs</h2>
          <span class="application-detail__count"
            >{{ application.redirectUris.length }} allowed</span
          >
        </header>
        <ul
          v-if="application.redirectUris.length"
          class="application-detail__list"
          data-testid="redirect-uris"
        >
          <li v-for="uri in application.redirectUris" :key="uri" class="application-detail__item">
            <span class="application-detail__uri">{{ uri }}</span>
          </li>
        </ul>
        <p v-else class="application-detail__none">
          No redirect URI: sign-in redirects are refused.
        </p>
      </section>

      <section class="application-detail__card">
        <header class="application-detail__header">
          <h2 class="application-detail__heading">Scopes</h2>
          <span class="application-detail__count">{{ application.scopes.length }} allowed</span>
        </header>
        <ul v-if="application.scopes.length" class="application-detail__list" data-testid="scopes">
          <li v-for="scope in application.scopes" :key="scope" class="application-detail__item">
            <span class="application-detail__scope">{{ scope }}</span>
            <span class="application-detail__scope-text">{{
              describeScope(scope).description
            }}</span>
          </li>
        </ul>
        <p v-else class="application-detail__none">This application may request no scope.</p>
      </section>
    </div>

    <ConfirmModal
      v-if="confirmingDelete"
      title="Delete application?"
      :confirm-label="deleting ? 'Deleting…' : 'Delete'"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    >
      <template #icon><Trash2 :size="20" /></template>
      This will permanently delete the application
      <strong class="application-detail__strong">{{ application.name }}</strong
      >. Its tokens are revoked and users can no longer sign in through it.
    </ConfirmModal>

    <ConfirmModal
      v-if="confirmingRegenerate"
      title="Regenerate client secret?"
      :confirm-label="regenerating ? 'Generating…' : 'Regenerate'"
      @confirm="confirmRegenerate"
      @cancel="cancelRegenerate"
    >
      <template #icon><KeyRound :size="20" /></template>
      The current secret of
      <strong class="application-detail__strong">{{ application.name }}</strong> stops working
      immediately. The application must be updated with the new one.
    </ConfirmModal>

    <ClientSecretModal
      v-if="newSecret"
      title="New client secret"
      :client-id="application.clientId"
      :client-secret="newSecret"
      @close="dismissSecret"
    />
  </template>
</template>

<style scoped lang="scss" src="./ApplicationDetailView.style.scss"></style>
