<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppHeader, AppSidebar, ToastContainer } from '@/components/ui'
import { api } from '@/lib/api'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

const route = useRoute()
const router = useRouter()
const menu = ref(false)

// The sidebar entry to highlight comes from the active route's `meta.page`.
const page = computed<Page>(() => route.meta.page ?? 'dashboard')

async function logout() {
  // Ends the API session; leaving the page must work even when the API is unreachable.
  await api.auth.logout().catch(() => undefined)
  await router.push(ROUTES.signin)
}
</script>

<template>
  <div class="admin-view">
    <AppSidebar :page="page" :open="menu" @close="menu = false" @logout="logout" />
    <div class="admin-view__content">
      <AppHeader :page="page" @open-menu="menu = true" />
      <main class="admin-view__main">
        <RouterView />
      </main>
    </div>
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss" src="./AdminView.style.scss"></style>
