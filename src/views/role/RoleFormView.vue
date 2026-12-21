<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import { Info, LoaderCircle } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { AlertBanner, BackLink, FormField, LoadingState, PageIntro } from '@/components/ui'
import ScopePicker from '@/components/scopes/ScopePicker/ScopePicker.vue'
import { useRoleForm } from '@/composables/role/useRoleForm'
import { ROLE_DESCRIPTION_MAX, ROLE_NAME_MAX } from '@/lib/data/constants'
import { ROLE_ROUTES } from '@/types/routes'

const route = useRoute()
// `/roles/create` has no id param; `/roles/:id/edit` has one.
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
  reload,
  submit,
} = useRoleForm(id)

const backTo = computed(() => (id.value ? ROLE_ROUTES.detail(id.value) : ROLE_ROUTES.list))
</script>

<template>
  <BackLink :to="backTo">{{ isEdit ? 'Back to role' : 'Back to roles' }}</BackLink>

  <PageIntro
    page="roles"
    :title="isEdit ? 'Edit role' : 'New role'"
    :description="
      isEdit
        ? 'Change the name, description and scopes of this role.'
        : 'Name the role and choose the scopes it grants.'
    "
  />

  <LoadingState v-if="loading" label="Loading role…" />

  <section
    v-else-if="notFound"
    class="role-form__card role-form__card--empty"
    data-testid="not-found"
  >
    <p class="role-form__empty-text">Role not found. It may have been deleted.</p>
    <BaseButton variant="secondary" :to="ROLE_ROUTES.list">Back to roles</BaseButton>
  </section>

  <AlertBanner v-else-if="loadError">
    {{ loadError }}
    <template #action>
      <BaseButton variant="secondary" @click="reload">Try again</BaseButton>
    </template>
  </AlertBanner>

  <form v-else class="role-form" novalidate data-testid="role-form" @submit.prevent="submit">
    <AlertBanner v-if="submitError">{{ submitError }}</AlertBanner>

    <section class="role-form__card">
      <div class="role-form__fields">
        <FormField
          v-model="form.name"
          label="Name"
          placeholder="e.g. Administrator"
          :maxlength="ROLE_NAME_MAX"
          :error="errors.name"
        />
        <FormField
          v-model="form.description"
          label="Description"
          placeholder="What is this role for?"
          multiline
          :required="false"
          :maxlength="ROLE_DESCRIPTION_MAX"
          :error="errors.description"
        />
      </div>
    </section>

    <section class="role-form__card">
      <header class="role-form__header">
        <h2 class="role-form__heading">Scopes</h2>
      </header>
      <div class="role-form__picker">
        <ScopePicker v-model="form.scopes" :disabled="submitting" />
      </div>
    </section>

    <p class="role-form__note">
      <Info :size="16" class="role-form__note-icon" />
      Scopes are referenced by name. Users get them through the roles they are assigned.
    </p>

    <div class="role-form__footer">
      <BaseButton variant="secondary" :to="backTo">Cancel</BaseButton>
      <BaseButton variant="primary" type="submit" :disabled="submitting" data-testid="submit">
        <LoaderCircle v-if="submitting" :size="16" class="role-form__spinner" />
        {{ isEdit ? 'Save changes' : 'Create role' }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped lang="scss" src="./RoleFormView.style.scss"></style>
