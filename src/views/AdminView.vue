<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/ui/AppHeader.vue'
import AppSidebar from '@/components/ui/AppSidebar.vue'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

defineProps<{ page: Page }>()
const emit = defineEmits<{ logout: []; page: [page: Page] }>()
const menu = ref(false)
const router = useRouter()

function navigateToPage(page: Page) {
  emit('page', page)
  void router.push(ROUTES[page])
}
</script>

<template>
  <div class="admin-view">
    <AppSidebar
      :page="page"
      :open="menu"
      @page="navigateToPage"
      @close="menu = false"
      @logout="emit('logout')"
    />
    <div class="admin-view__box">
      <AppHeader :page="page" @open-menu="menu = true" />
      <main class="admin-view__main">
        <slot />
      </main>
    </div>
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss" src="./AdminView.style.scss"></style>
