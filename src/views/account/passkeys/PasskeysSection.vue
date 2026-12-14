<script setup lang="ts">
import BaseList from '@/components/ui/BaseList/BaseList.vue'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { KeyRound, Loader2, Plus, Trash2 } from '@lucide/vue'
import { ConfirmModal } from '@/components/ui'
import { usePasskeys } from '@/composables/account/usePasskeys'

const {
  supported,
  passkeys,
  loading,
  loaded,
  adding,
  newName,
  error,
  toRemove,
  removing,
  add,
  askRemove,
  cancelRemove,
  confirmRemove,
} = usePasskeys()

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <section class="passkeys-section" aria-label="Passkeys">
    <header class="passkeys-section__header">
      <div>
        <h2 class="passkeys-section__title">Passkeys</h2>
        <p class="passkeys-section__text">
          Sign in with Face ID, your fingerprint or your device PIN instead of a password.
        </p>
      </div>
    </header>

    <form v-if="supported" class="passkeys-section__form" @submit.prevent="add">
      <input
        v-model="newName"
        type="text"
        maxlength="100"
        placeholder="Name (e.g. MacBook, iPhone)"
        aria-label="Passkey name"
        class="passkeys-section__input"
        :disabled="adding"
      />
      <BaseButton variant="primary" :disabled="adding" type="submit">
        <Loader2 v-if="adding" :size="16" class="passkeys-section__spinner" />
        <Plus v-else :size="16" />
        {{ adding ? 'Waiting for your device...' : 'Add a passkey' }}
      </BaseButton>
    </form>
    <p v-else class="passkeys-section__muted">This browser does not support passkeys.</p>

    <AlertBanner v-if="error" class="passkeys-section__alert">{{ error }}</AlertBanner>

    <div v-if="loading" class="passkeys-section__muted" role="status">
      <Loader2 :size="16" class="passkeys-section__spinner" /> Loading passkeys...
    </div>
    <BaseList v-else-if="passkeys.length" :items="passkeys" class="passkeys-section__list">
      <template #default="{ item: passkey }">
        <div class="passkeys-section__item">
          <span class="passkeys-section__icon" aria-hidden="true"><KeyRound :size="18" /></span>
          <div class="passkeys-section__info">
            <p class="passkeys-section__name">
              {{ passkey.name }}
              <span v-if="passkey.isBackedUp" class="passkeys-section__badge">Synced</span>
            </p>
            <p class="passkeys-section__meta">
              Added {{ formatDate(passkey.createdAt) }} ·
              {{
                passkey.lastUsedAt ? `Last used ${formatDate(passkey.lastUsedAt)}` : 'Never used'
              }}
            </p>
          </div>
          <BaseButton
            variant="danger-outline"
            :aria-label="`Remove passkey ${passkey.name}`"
            @click="askRemove(passkey)"
          >
            <Trash2 :size="16" />
          </BaseButton>
        </div>
      </template>
    </BaseList>
    <p v-else-if="loaded" class="passkeys-section__muted">No passkey yet.</p>

    <ConfirmModal
      v-if="toRemove"
      title="Remove passkey?"
      :confirm-label="removing ? 'Removing…' : 'Remove'"
      :confirm-disabled="removing"
      @confirm="confirmRemove"
      @cancel="cancelRemove"
    >
      <template #icon><Trash2 :size="20" /></template>
      You will no longer be able to sign in with “{{ toRemove.name }}”. The key also stays on your
      device until you delete it there.
    </ConfirmModal>
  </section>
</template>

<style scoped lang="scss" src="./PasskeysSection.style.scss"></style>
