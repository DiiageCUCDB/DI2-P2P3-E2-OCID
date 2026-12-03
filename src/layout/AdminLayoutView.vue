<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminView from '@/layout/AdminView.vue'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

const route = useRoute()
const router = useRouter()

// The sidebar entry to highlight comes from the active route's `meta.page`.
const page = computed<Page>(() => route.meta.page ?? 'dashboard')
</script>

<template>
  <AdminView :page="page" @logout="router.push(ROUTES.signin)">
    <RouterView />
  </AdminView>
</template>
