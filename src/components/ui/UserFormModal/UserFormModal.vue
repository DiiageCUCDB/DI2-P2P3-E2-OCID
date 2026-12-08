<script setup lang="ts">
import { X } from '@lucide/vue'
import type { UserFormValues } from '@/types'

defineModel<UserFormValues>('form', { required: true })

withDefaults(
  defineProps<{
    editing: boolean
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
      :aria-label="editing ? 'Edit user' : 'Create user'"
    >
      <header class="user-modal__header">
        <div>
          <h2 class="user-modal__title">
            {{ editing ? 'Edit user' : 'New user' }}
          </h2>

          <p class="user-modal__subtitle">
            {{
              editing
                ? 'Update the user information.'
                : 'Enter the information for the new user.'
            }}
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

        <div v-if="!editing" class="user-modal__field">
          <label for="user-password" class="user-modal__label">
            Password
          </label>

          <input
            id="user-password"
            v-model="form.password"
            class="user-modal__input"
            type="password"
            placeholder="Enter a password"
            autocomplete="new-password"
            required
          />
        </div>

        <div class="user-modal__permission">
          <label class="user-modal__checkbox-label">
            <input
              v-model="form.isOverlord"
              type="checkbox"
              class="user-modal__checkbox"
            />

            <span>
              <strong>Administrator</strong>
              <small>
                Grant administrator privileges to this user.
              </small>
            </span>
          </label>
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
                : editing
                  ? 'Save changes'
                  : 'Create user'
            }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./UserFormModal.style.scss"></style>