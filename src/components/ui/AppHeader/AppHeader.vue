<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import { Menu } from '@lucide/vue'
import { PAGE_TITLES } from '@/lib/data/constants'
import type { Page } from '@/types'

defineProps<{ page: Page }>()
defineEmits<{ openMenu: [] }>()
</script>

<template>
  <header class="app-header">
    <div class="app-header__start">
      <BaseIconButton label="Open menu" class="app-header__icon-button" @click="$emit('openMenu')">
        <Menu :size="21" />
      </BaseIconButton>
      <div class="app-header__brand">
        AccessFlow <span class="app-header__separator">/</span>
        <span class="app-header__page-title">{{ PAGE_TITLES[page][0] }}</span>
      </div>
    </div>
    <div class="app-header__actions">
      <span class="app-header__divider" />
      <div class="app-header__account">
        <span class="app-header__avatar"> SM </span>
        <span class="app-header__account-name">Sophie Martin</span>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss" src="./AppHeader.style.scss"></style>
