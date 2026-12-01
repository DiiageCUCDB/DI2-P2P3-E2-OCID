<script setup lang="ts">
import { AppWindow, FileClock, LayoutDashboard, LogOut, Settings, UsersRound, X } from '@lucide/vue'
import type { Component } from 'vue'
import AppLogo from './AppLogo.vue'
import type { Page } from '@/types'

defineProps<{ page: Page; open: boolean }>()
const emit = defineEmits<{ page: [page: Page]; close: []; logout: [] }>()

const nav: [Page, string, Component][] = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['users', 'Users', UsersRound],
  ['applications', 'Applications', AppWindow],
  ['logs', 'Logs & monitoring', FileClock],
]

const go = (id: Page) => {
  emit('page', id)
  emit('close')
}
</script>

<template>
  <button
    v-if="open"
    type="button"
    aria-label="Close menu"
    class="app-sidebar__overlay"
    @click="$emit('close')"
  />
  <aside
    class="app-sidebar__aside"
    :class="open ? 'app-sidebar__aside--open' : 'app-sidebar__aside--closed'"
  >
    <div class="app-sidebar__row">
      <AppLogo light />
      <button
        type="button"
        aria-label="Close menu"
        class="app-sidebar__button"
        @click="$emit('close')"
      >
        <X :size="21" />
      </button>
    </div>
    <nav class="app-sidebar__nav" aria-label="Main navigation">
      <p class="app-sidebar__eyebrow">Workspace</p>
      <button
        v-for="[id, label, icon] in nav"
        :key="id"
        type="button"
        class="app-sidebar__button-2"
        :class="page === id ? 'app-sidebar__button-2--active' : 'app-sidebar__button-2--idle'"
        @click="go(id)"
      >
        <component :is="icon" :size="19" />
        <span>{{ label }}</span>
      </button>
      <p class="app-sidebar__eyebrow-2">Settings</p>
      <button type="button" class="app-sidebar__button-3"><Settings :size="19" /> Settings</button>
    </nav>
    <div class="app-sidebar__box">
      <div class="app-sidebar__row-2">
        <span class="app-sidebar__icon-box"> SM </span>
        <div class="app-sidebar__box-2">
          <div class="app-sidebar__text">Sophie Martin</div>
          <div class="app-sidebar__hint">Administrator</div>
        </div>
        <button
          type="button"
          title="Sign out"
          aria-label="Sign out"
          class="app-sidebar__button-4"
          @click="$emit('logout')"
        >
          <LogOut :size="18" />
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped lang="scss" src="./AppSidebar.style.scss"></style>
