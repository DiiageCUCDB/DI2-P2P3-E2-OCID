<script setup lang="ts">
import { PAGE_TITLES } from '@/lib/data/constants'
import type { Page } from '@/types'

defineProps<{ page: Page }>()
</script>

<template>
  <div class="page-intro">
    <div>
      <h1 class="page-intro__title">
        {{ PAGE_TITLES[page][0] }}
      </h1>
      <p class="page-intro__text">{{ PAGE_TITLES[page][1] }}</p>
    </div>
    <slot name="action" />
  </div>
</template>

<style scoped lang="scss" src="./PageIntro.style.scss"></style>
