<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminView from '@/layout/AdminView.vue'
import { api } from '@/lib/api'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

const route = useRoute()
const router = useRouter()

// The sidebar entry to highlight comes from the active route's `meta.page`.
const page = computed<Page>(() => route.meta.page ?? 'dashboard')

async function logout() {
  // Ends the API session; leaving the page must work even when the API is unreachable.
  await api.auth.logout().catch(() => undefined)
  await router.push(ROUTES.signin)
}
</script>

<template>
  <AdminView :page="page" @logout="logout">
    <RouterView />
  </AdminView>
</template>
