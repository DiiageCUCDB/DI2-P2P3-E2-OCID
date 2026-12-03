<script setup lang="ts">
import { Menu } from '@lucide/vue'
import { PAGE_TITLES } from '@/lib/data/constants'
import type { Page } from '@/types'

defineProps<{ page: Page }>()
defineEmits<{ openMenu: [] }>()
</script>

<template>
  <header class="app-header">
    <div class="app-header__row">
      <button
        type="button"
        aria-label="Open menu"
        class="app-header__icon-button"
        @click="$emit('openMenu')"
      >
        <Menu :size="21" />
      </button>
      <div class="app-header__text">
        AccessFlow <span class="app-header__text-2">/</span>
        <span class="app-header__text-3">{{ PAGE_TITLES[page][0] }}</span>
      </div>
    </div>
    <div class="app-header__row-2">
      <span class="app-header__text-4" />
      <div class="app-header__row-3">
        <span class="app-header__icon-box"> SM </span>
        <span class="app-header__text-5">Sophie Martin</span>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss" src="./AppHeader.style.scss"></style>
