<script setup lang="ts">
import { ShieldCheck } from '@lucide/vue'

withDefaults(defineProps<{ light?: boolean }>(), { light: false })
</script>

<template>
  <div class="app-logo">
    <span class="app-logo__mark" :class="light ? 'app-logo__mark--light' : 'app-logo__mark--dark'">
      <ShieldCheck
        :class="light ? 'app-logo__icon--light' : 'app-logo__icon--dark'"
        :size="21"
        :stroke-width="2.4"
      />
    </span>
    <div>
      <div
        class="app-logo__wordmark"
        :class="light ? 'app-logo__wordmark--light' : 'app-logo__wordmark--dark'"
      >
        AccessFlow
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./AppLogo.style.scss"></style>
