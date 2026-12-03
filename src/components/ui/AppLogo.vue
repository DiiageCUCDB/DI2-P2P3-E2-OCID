<script setup lang="ts">
import { ShieldCheck } from '@lucide/vue'

withDefaults(defineProps<{ light?: boolean }>(), { light: false })
</script>

<template>
  <div class="app-logo">
    <span
      class="app-logo__icon-box"
      :class="light ? 'app-logo__icon-box--light' : 'app-logo__icon-box--dark'"
    >
      <ShieldCheck
        :class="light ? 'app-logo__icon--light' : 'app-logo__icon--dark'"
        :size="21"
        :stroke-width="2.4"
      />
    </span>
    <div>
      <div class="app-logo__text" :class="light ? 'app-logo__text--light' : 'app-logo__text--dark'">
        AccessFlow
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./AppLogo.style.scss"></style>
