<script setup lang="ts">
import AlertBanner from '../ui/AlertBanner/AlertBanner.vue'
import BaseButton from '../ui/BaseButton/BaseButton.vue'
import BaseModal from '../ui/BaseModal/BaseModal.vue'
import FormField from '../ui/FormField/FormField.vue'
import type { UserFormValues } from '@/types'
import ScopePicker from '../scopes/ScopePicker/ScopePicker.vue'

defineModel<UserFormValues>('form', { required: true })

withDefaults(
  defineProps<{
    formError?: string
    apiError?: string
    saving?: boolean
  }>(),
  {
    formError: '',
    apiError: '',
    saving: false,
  },
)

const emit = defineEmits<{
  submit: [event: SubmitEvent]
  close: []
}>()
</script>

<template>
  <BaseModal
    title="Edit user"
    subtitle="Update the user information and direct scopes."
    @close="emit('close')"
  >
    <form class="user-modal__form" @submit.prevent="emit('submit', $event)">
      <FormField
        v-model="form.email"
        label="Email address"
        type="email"
        placeholder="user@example.com"
        autocomplete="email"
        :maxlength="320"
      />

      <div class="user-modal__permission">
        <label class="user-modal__checkbox-label">
          <input v-model="form.isDisabled" type="checkbox" class="user-modal__checkbox" />

          <span>
            <strong>Disable account</strong>
            <small> Prevent this user from signing in. </small>
          </span>
        </label>
      </div>

      <div class="user-modal__scopes-field">
        <span id="user-modal-scopes-label" class="user-modal__label">Direct scopes</span>
        <ScopePicker
          v-model="form.scopes"
          :disabled="saving"
          empty-text="Use “Add scopes” to grant direct permissions to this user."
        />
      </div>

      <AlertBanner v-if="formError || apiError">{{ formError || apiError }}</AlertBanner>

      <footer class="user-modal__footer">
        <BaseButton variant="secondary" :disabled="saving" @click="emit('close')">
          Cancel
        </BaseButton>
        <BaseButton type="submit" :disabled="saving">
          {{ saving ? 'Saving...' : 'Save changes' }}
        </BaseButton>
      </footer>
    </form>
  </BaseModal>
</template>

<style scoped lang="scss" src="./UserFormModal.style.scss"></style>
