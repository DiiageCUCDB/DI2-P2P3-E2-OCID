<script setup lang="ts">
import { X } from '@lucide/vue'
import type { ScopeOption, UserFormValues } from '@/types'
import ScopePicker from '../ScopePicker/ScopePicker.vue'

defineModel<UserFormValues>('form', { required: true })

withDefaults(
  defineProps<{
    scopeOptions: readonly ScopeOption[]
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
  <div class="user-modal__overlay" @click.self="emit('close')">
    <section
      class="user-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Edit user"
    >
      <header class="user-modal__header">
        <div>
          <h2 class="user-modal__title">
            Edit user
          </h2>

          <p class="user-modal__subtitle">
            Update the user information and direct scopes.
          </p>
        </div>

        <button
          type="button"
          class="user-modal__close"
          aria-label="Close"
          @click="emit('close')"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </header>

      <form
        class="user-modal__form"
        @submit.prevent="emit('submit', $event)"
      >
        <div class="user-modal__field">
          <label for="user-email" class="user-modal__label">
            Email address
          </label>

          <input
            id="user-email"
            v-model="form.email"
            class="user-modal__input"
            type="email"
            placeholder="user@example.com"
            autocomplete="email"
            required
            maxlength="320"
          />
        </div>

        <div class="user-modal__permission">
          <label class="user-modal__checkbox-label">
            <input
              v-model="form.isDisabled"
              type="checkbox"
              class="user-modal__checkbox"
            />

            <span>
              <strong>Disable account</strong>
              <small>
                Prevent this user from signing in.
              </small>
            </span>
          </label>
        </div>

        <div class="user-modal__field">
          <label class="user-modal__label">Direct scopes</label>
          <ScopePicker
            v-model="form.scopes"
            :options="scopeOptions"
            :disabled="saving"
            empty-text="Use “Add scopes” to grant direct permissions to this user."
          />
        </div>

        <p v-if="formError" class="user-modal__error">
          {{ formError }}
        </p>

        <p v-if="apiError" class="user-modal__error">
          {{ apiError }}
        </p>

        <footer class="user-modal__footer">
          <button
            type="button"
            class="user-modal__button user-modal__button--secondary"
            :disabled="saving"
            @click="emit('close')"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="user-modal__button user-modal__button--primary"
            :disabled="saving"
          >
            {{
              saving
                ? 'Saving...'
                : 'Save changes'
            }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./UserFormModal.style.scss"></style>