<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import {
  AppWindow,
  FileClock,
  KeyRound,
  LayoutDashboard,
  Link2,
  LogOut,
  ShieldCheck,
  UsersRound,
  X,
} from '@lucide/vue'
import type { Component } from 'vue'
import AppLogo from '../AppLogo/AppLogo.vue'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

defineProps<{ page: Page; open: boolean }>()
defineEmits<{ close: []; logout: [] }>()

const nav: [Page, string, Component][] = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['users', 'Users', UsersRound],
  ['roles', 'Roles', ShieldCheck],
  ['scopes', 'Scopes', KeyRound],
  ['applications', 'Applications', AppWindow],
  ['account', 'Account', Link2],
  ['logs', 'Logs & monitoring', FileClock],
]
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
    <div class="app-sidebar__header">
      <AppLogo light />
      <BaseIconButton label="Close menu" class="app-sidebar__button-close" @click="$emit('close')">
        <X :size="21" />
      </BaseIconButton>
    </div>
    <nav class="app-sidebar__nav" aria-label="Main navigation">
      <p class="app-sidebar__eyebrow">Workspace</p>
      <RouterLink
        v-for="[id, label, icon] in nav"
        :key="id"
        :to="ROUTES[id]"
        class="app-sidebar__link"
        :class="page === id ? 'app-sidebar__link--active' : 'app-sidebar__link--idle'"
        @click="$emit('close')"
      >
        <component :is="icon" :size="19" />
        <span>{{ label }}</span>
      </RouterLink>
    </nav>
    <div class="app-sidebar__footer">
      <div class="app-sidebar__account">
        <span class="app-sidebar__avatar"> SM </span>
        <div class="app-sidebar__account-details">
          <div class="app-sidebar__account-name">Sophie Martin</div>
          <div class="app-sidebar__account-role">Administrator</div>
        </div>
        <BaseIconButton
          title="Sign out"
          label="Sign out"
          class="app-sidebar__button-logout"
          @click="$emit('logout')"
        >
          <LogOut :size="18" />
        </BaseIconButton>
      </div>
    </div>
  </aside>
</template>

<style scoped lang="scss" src="./AppSidebar.style.scss"></style>
