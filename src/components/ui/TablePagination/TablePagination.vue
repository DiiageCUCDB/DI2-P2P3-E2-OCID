<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed } from 'vue'

const props = withDefaults(defineProps<{ count: string; page?: number; pageCount?: number }>(), {
  page: 1,
  pageCount: 1,
})
const emit = defineEmits<{ 'update:page': [page: number] }>()

const MAX_VISIBLE_PAGES = 5

// A window of at most MAX_VISIBLE_PAGES page numbers kept around the current page.
const pages = computed(() => {
  const size = Math.min(MAX_VISIBLE_PAGES, props.pageCount)
  const first = Math.min(
    Math.max(1, props.page - Math.floor(size / 2)),
    Math.max(1, props.pageCount - size + 1),
  )
  return Array.from({ length: size }, (_, i) => first + i)
})

function go(page: number) {
  if (page >= 1 && page <= props.pageCount && page !== props.page) emit('update:page', page)
}
</script>

<template>
  <div class="table-pagination">
    <span class="table-pagination__count">{{ count }}</span>
    <nav v-if="pageCount > 1" aria-label="Pagination" class="table-pagination__pages">
      <button
        type="button"
        aria-label="Previous page"
        class="table-pagination__arrow"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        <ChevronLeft :size="15" />
      </button>
      <button
        v-for="n in pages"
        :key="n"
        type="button"
        class="table-pagination__page"
        :class="{ 'table-pagination__page--active': n === page }"
        :aria-current="n === page ? 'page' : undefined"
        @click="go(n)"
      >
        {{ n }}
      </button>
      <button
        type="button"
        aria-label="Next page"
        class="table-pagination__arrow"
        :disabled="page >= pageCount"
        @click="go(page + 1)"
      >
        <ChevronRight :size="15" />
      </button>
    </nav>
  </div>
</template>

<style scoped lang="scss" src="./TablePagination.style.scss"></style>
