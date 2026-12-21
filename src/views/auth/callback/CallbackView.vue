<script setup lang="ts">
import { Loader2 } from '@lucide/vue'
import { onBeforeUnmount, onMounted } from 'vue'
import { AuthShell } from '@/components/ui'
import { useAuth } from '@/composables/auth/useAuth'

// Mocked redirect back from the identity provider (code exchange).
const { completeCallback } = useAuth()

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(completeCallback, 1400)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <AuthShell>
    <div role="status" class="callback-view__content">
      <Loader2 :size="34" class="callback-view__spinner" />
      <h1 class="callback-view__title">Signing you in...</h1>
      <p class="callback-view__message">Exchanging the authorization code for tokens.</p>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="./CallbackView.style.scss"></style>
