<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { Check, Circle, Eye, EyeOff, Loader2 } from '@lucide/vue'
import { AuthShell } from '@/components/ui'
import { useRegister } from '@/composables/auth/useRegister'

const r = useRegister()
</script>

<template>
  <AuthShell>
    <h1 class="auth-form__title">Create your account</h1>
    <p class="auth-form__text">Next, you will set up two-factor authentication.</p>

    <AlertBanner v-if="r.error.value" class="auth-form__alert">{{ r.error.value }}</AlertBanner>

    <form class="auth-form__form" novalidate @submit.prevent="r.submit">
      <input
        v-model="r.email.value"
        type="email"
        placeholder="Email address"
        aria-label="Email address"
        autocomplete="username"
        autofocus
        class="auth-form__input"
      />

      <div class="register-view__password-field">
        <input
          v-model="r.password.value"
          :type="r.showPassword.value ? 'text' : 'password'"
          placeholder="Password"
          aria-label="Password"
          autocomplete="new-password"
          class="auth-form__input auth-form__input--with-icon"
        />
        <BaseIconButton
          class="register-view__reveal"
          :label="r.showPassword.value ? 'Hide password' : 'Show password'"
          @click="r.toggleShowPassword"
        >
          <EyeOff v-if="r.showPassword.value" :size="17" />
          <Eye v-else :size="17" />
        </BaseIconButton>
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
          class="auth-form__input auth-form__input--with-icon"
        />
        <p v-if="r.mismatch.value" class="register-view__mismatch">
          The two passwords do not match.
        </p>
      </div>

      <BaseButton :disabled="r.loading.value" type="submit" class="auth-form__action">
        <template v-if="r.loading.value">
          <Loader2 :size="18" class="auth-form__spinner" /> Creating account...
        </template>
        <template v-else>Create account</template>
      </BaseButton>
    </form>
  </AuthShell>
</template>

<style scoped lang="scss" src="@/styles/auth.scss"></style>
<style scoped lang="scss" src="./RegisterView.style.scss"></style>
