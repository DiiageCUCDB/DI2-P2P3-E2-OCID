<script setup lang="ts">
import { PAGE_TITLES } from '@/lib/data/constants'
import type { Page } from '@/types'

/** `title` / `description` override the page's default texts (e.g. a role name on its detail page). */
defineProps<{ page: Page; title?: string; description?: string }>()
</script>

<template>
  <div class="page-intro">
    <div>
      <h1 class="page-intro__title">
        {{ title ?? PAGE_TITLES[page][0] }}
      </h1>
      <p class="page-intro__description">{{ description ?? PAGE_TITLES[page][1] }}</p>
    </div>
    <slot name="action" />
  </div>
</template>

<style scoped lang="scss" src="./PageIntro.style.scss"></style>
