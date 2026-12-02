<script setup lang="ts">
import { Info, LoaderCircle } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertBanner,
  BackLink,
  ClientSecretModal,
  FormField,
  LoadingState,
  PageIntro,
  ScopePicker,
} from '@/components/ui'
import { useApplicationForm } from '@/composables/application/useApplicationForm'
import { APPLICATION_NAME_MAX, APPLICATION_REDIRECT_URIS_MAX } from '@/lib/data/constants'
import { APPLICATION_ROUTES } from '@/types/routes'

const route = useRoute()
// `/applications/create` has no id param; `/applications/:id/edit` has one.
const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : undefined))

const {
  isEdit,
  form,
  errors,
  submitError,
  submitting,
  loading,
  loadError,
  notFound,
  scopeOptions,
  created,
  reload,
  submit,
  finishCreation,
} = useApplicationForm(id)

const backTo = computed(() =>
  id.value ? APPLICATION_ROUTES.detail(id.value) : APPLICATION_ROUTES.list,
)
</script>

<template>
  <BackLink :to="backTo">{{ isEdit ? 'Back to application' : 'Back to applications' }}</BackLink>

  <PageIntro
    page="applications"
    :title="isEdit ? 'Edit application' : 'New application'"
    :description="
      isEdit
        ? 'Change the name, redirect URIs and scopes of this application.'
        : 'Register a client application and choose what it may request.'
    "
  />

  <LoadingState v-if="loading" label="Loading application…" />

  <section
    v-else-if="notFound"
    class="application-form__card application-form__card--empty"
    data-testid="not-found"
  >
    <p class="application-form__empty-text">Application not found. It may have been deleted.</p>
    <RouterLink :to="APPLICATION_ROUTES.list" class="application-form__button">
      Back to applications
    </RouterLink>
  </section>

  <AlertBanner v-else-if="loadError">
    {{ loadError }}
    <template #action>
      <button type="button" class="application-form__retry" @click="reload">Try again</button>
    </template>
  </AlertBanner>

  <form
    v-else
    class="application-form"
    novalidate
    data-testid="application-form"
    @submit.prevent="submit"
  >
    <AlertBanner v-if="submitError">{{ submitError }}</AlertBanner>

    <section class="application-form__card">
      <div class="application-form__fields">
        <FormField
          v-model="form.name"
          label="Name"
          placeholder="e.g. Internal CRM"
          :maxlength="APPLICATION_NAME_MAX"
          :error="errors.name"
        />

        <fieldset class="application-form__group">
          <legend class="application-form__legend">Client type</legend>
          <div v-if="!isEdit" class="application-form__choices">
            <label class="application-form__choice">
              <input
                v-model="form.isConfidential"
                type="radio"
                name="client-type"
                :value="true"
                class="application-form__choice-input"
                data-testid="type-confidential"
              />
              <span>
                <span class="application-form__choice-title">Confidential</span>
                <span class="application-form__choice-text">
                  Server-side app that can keep a secret. One is generated and shown once.
                </span>
              </span>
            </label>
            <label class="application-form__choice">
              <input
                v-model="form.isConfidential"
                type="radio"
                name="client-type"
                :value="false"
                class="application-form__choice-input"
                data-testid="type-public"
              />
              <span>
                <span class="application-form__choice-title">Public</span>
                <span class="application-form__choice-text">
                  Single-page or mobile app: no secret, signs in with PKCE.
                </span>
              </span>
            </label>
          </div>
          <p v-else class="application-form__readonly">
            {{ form.isConfidential ? 'Confidential' : 'Public (PKCE)' }}. The client type cannot be
            changed after creation.
          </p>
        </fieldset>

        <label class="application-form__choice">
          <input
            v-model="form.isFirstParty"
            type="checkbox"
            class="application-form__choice-input"
            data-testid="first-party"
          />
          <span>
            <span class="application-form__choice-title">First-party application</span>
            <span class="application-form__choice-text">
              Built by your organisation: users are not asked for consent.
            </span>
          </span>
        </label>
      </div>
    </section>

    <section class="application-form__card">
      <header class="application-form__header">
        <h2 class="application-form__heading">Redirect URIs</h2>
      </header>
      <div class="application-form__fields">
        <FormField
          v-model="form.redirectUris"
          label="Allowed redirect URIs"
          placeholder="https://app.example.com/callback"
          multiline
          :required="false"
          :error="errors.redirectUris"
        />
        <p class="application-form__hint">
          One URI per line, {{ APPLICATION_REDIRECT_URIS_MAX }} maximum. Use https (http is accepted
          on localhost only), without “#”.
        </p>
      </div>
    </section>

    <section class="application-form__card application-form__card--picker">
      <header class="application-form__header">
        <h2 class="application-form__heading">Scopes</h2>
      </header>
      <div class="application-form__picker">
        <ScopePicker
          v-model="form.scopes"
          :options="scopeOptions"
          :disabled="submitting"
          empty-text="Use “Add scopes” to choose what this application may request."
        />
      </div>
    </section>

    <p class="application-form__note">
      <Info :size="16" class="application-form__note-icon" />
      The client ID is generated by the server. Scopes are what the application may request: users
      still only get the scopes their roles grant.
    </p>

    <div class="application-form__footer">
      <RouterLink :to="backTo" class="application-form__button">Cancel</RouterLink>
      <button
        type="submit"
        class="application-form__button application-form__button--primary"
        :disabled="submitting"
        data-testid="submit"
      >
        <LoaderCircle v-if="submitting" :size="16" class="application-form__spinner" />
        {{ isEdit ? 'Save changes' : 'Create application' }}
      </button>
    </div>
  </form>

  <ClientSecretModal
    v-if="created"
    title="Application created"
    :client-id="created.application.clientId"
    :client-secret="created.clientSecret"
    @close="finishCreation"
  />
</template>

<style scoped lang="scss" src="./ApplicationFormView.style.scss"></style>
