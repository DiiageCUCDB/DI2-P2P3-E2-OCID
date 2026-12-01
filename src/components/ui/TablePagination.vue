<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'

defineProps<{ count: string }>()
</script>

<template>
  <div class="table-pagination">
    <span class="table-pagination__hint">{{ count }}</span>
    <div class="table-pagination__row">
      <button type="button" aria-label="Previous page" class="table-pagination__icon-button">
        <ChevronLeft :size="15" />
      </button>
      <button type="button" class="table-pagination__primary-button">1</button>
      <button type="button" class="table-pagination__button">2</button>
      <button type="button" class="table-pagination__button-2">3</button>
      <button type="button" aria-label="Next page" class="table-pagination__icon-button-2">
        <ChevronRight :size="15" />
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./TablePagination.style.scss"></style>
