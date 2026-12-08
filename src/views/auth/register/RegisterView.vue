<script setup lang="ts">
import { AlertTriangle, Check, Circle, Eye, EyeOff, Loader2 } from '@lucide/vue'
import { AuthShell } from '@/components/ui'
import { useRegister } from '@/composables/auth/useRegister'

const r = useRegister()
</script>

<template>
  <AuthShell>
    <h1 class="register-view__title">Create your account</h1>
    <p class="register-view__text">Next, you will set up two-factor authentication.</p>

    <div v-if="r.error.value" role="alert" class="register-view__row">
      <AlertTriangle class="register-view__icon" :size="17" />
      <span>{{ r.error.value }}</span>
    </div>

    <form class="register-view__form" novalidate @submit.prevent="r.submit">
      <input
        v-model="r.email.value"
        type="email"
        placeholder="Email address"
        aria-label="Email address"
        autocomplete="username"
        autofocus
        class="register-view__input"
      />

      <div class="register-view__field">
        <input
          v-model="r.password.value"
          :type="r.showPassword.value ? 'text' : 'password'"
          placeholder="Password"
          aria-label="Password"
          autocomplete="new-password"
          class="register-view__input-2"
        />
        <button
          type="button"
          :aria-label="r.showPassword.value ? 'Hide password' : 'Show password'"
          class="register-view__button"
          @click="r.toggleShowPassword"
        >
          <EyeOff v-if="r.showPassword.value" :size="17" />
          <Eye v-else :size="17" />
        </button>
      </div>

      <ul aria-label="Password requirements" class="register-view__list">
        <li
          v-for="c in r.checks.value"
          :key="c.id"
          class="register-view__item"
          :class="c.ok ? 'register-view__item--ok' : 'register-view__item--pending'"
        >
          <Check v-if="c.ok" :size="14" />
          <Circle v-else :size="14" />
          {{ c.label }}
        </li>
      </ul>

      <div>
        <input
          v-model="r.confirm.value"
          :type="r.showPassword.value ? 'text' : 'password'"
          placeholder="Confirm password"
          aria-label="Confirm password"
          autocomplete="new-password"
          :aria-invalid="r.mismatch.value"
          class="register-view__input-3"
        />
        <p v-if="r.mismatch.value" class="register-view__text-2">The two passwords do not match.</p>
      </div>

      <button :disabled="r.loading.value" class="register-view__button-2">
        <template v-if="r.loading.value">
          <Loader2 :size="18" class="register-view__spinner" /> Creating account...
        </template>
        <template v-else>Create account</template>
      </button>
    </form>
  </AuthShell>
</template>

<style scoped lang="scss" src="./RegisterView.style.scss"></style>
