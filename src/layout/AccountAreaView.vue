<script setup lang="ts">
import { PageIntro } from '@/components/ui'
import { ACCOUNT_ROUTES } from '@/types/routes'
</script>

<template>
  <div class="connector-area-view">
    <PageIntro page="account" />

    <nav class="connector-area-view__tabs" aria-label="Account sections">
      <RouterLink
        :to="ACCOUNT_ROUTES.security"
        class="connector-area-view__tab"
        active-class="connector-area-view__tab--active"
      >
        Security
      </RouterLink>
      <RouterLink
        :to="ACCOUNT_ROUTES.applications"
        class="connector-area-view__tab"
        active-class="connector-area-view__tab--active"
      >
        Applications
      </RouterLink>
    </nav>

    <RouterView />
  </div>
</template>

<style scoped lang="scss" src="./AccountAreaView.style.scss"></style>
