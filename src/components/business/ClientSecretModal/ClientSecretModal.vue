<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import { Check, Copy, KeyRound } from '@lucide/vue'
import { ref } from 'vue'
import BaseModal from '../../ui/BaseModal/BaseModal.vue'

defineProps<{ title: string; clientId: string; clientSecret: string }>()
defineEmits<{ close: [] }>()

/** Which value was copied last, to swap its icon for a check mark for a moment. */
const copied = ref<'clientId' | 'clientSecret' | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function copy(field: 'clientId' | 'clientSecret', value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = field
    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => (copied.value = null), 2000)
  } catch {
    // Clipboard refused (permissions, insecure context): the value stays selectable in the field.
  }
}
</script>

<template>
  <BaseModal :title="title" @close="$emit('close')">
    <div class="client-secret-modal" data-testid="client-secret-modal">
      <div class="client-secret-modal__notice">
        <span class="client-secret-modal__notice-icon"><KeyRound :size="20" /></span>
        <p class="client-secret-modal__notice-text">
          Copy the client secret now and store it somewhere safe.
          <strong class="client-secret-modal__strong">It will not be shown again</strong>: only a
          hash is kept. If it is lost, generate a new one.
        </p>
      </div>

      <dl class="client-secret-modal__values">
        <div class="client-secret-modal__value">
          <dt class="client-secret-modal__label">Client ID</dt>
          <dd class="client-secret-modal__credential">
            <code class="client-secret-modal__code" data-testid="client-id">{{ clientId }}</code>
            <BaseIconButton
              class="client-secret-modal__copy"
              label="Copy client ID"
              @click="copy('clientId', clientId)"
            >
              <Check v-if="copied === 'clientId'" :size="16" />
              <Copy v-else :size="16" />
            </BaseIconButton>
          </dd>
        </div>
        <div class="client-secret-modal__value">
          <dt class="client-secret-modal__label">Client secret</dt>
          <dd class="client-secret-modal__credential">
            <code class="client-secret-modal__code" data-testid="client-secret">{{
              clientSecret
            }}</code>
            <BaseIconButton
              class="client-secret-modal__copy"
              label="Copy client secret"
              @click="copy('clientSecret', clientSecret)"
            >
              <Check v-if="copied === 'clientSecret'" :size="16" />
              <Copy v-else :size="16" />
            </BaseIconButton>
          </dd>
        </div>
      </dl>

      <div class="client-secret-modal__footer">
        <button
          type="button"
          class="client-secret-modal__button"
          data-testid="secret-done"
          @click="$emit('close')"
        >
          I have copied it
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss" src="./ClientSecretModal.style.scss"></style>
