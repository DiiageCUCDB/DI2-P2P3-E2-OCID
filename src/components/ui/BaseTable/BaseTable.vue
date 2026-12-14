<script setup lang="ts" generic="T extends { id: string | number }">
import type { TableColumn } from '@/types/table'

type ColumnSlotName = Extract<TableColumn['key'], string>

defineProps<{
  columns: TableColumn[]
  rows: T[]
  rowTestid?: string
  rowAttrs?: (row: T) => Record<string, string | number | boolean | undefined>
}>()

defineSlots<
  {
    [K in ColumnSlotName]?: (props: { row: T }) => unknown
  } & {
    empty?: () => unknown
  }
>()
</script>

<template>
  <table class="table">
    <thead class="table__head">
      <tr>
        <th
          v-for="column in columns"
          :key="column.key"
          scope="col"
          class="table__heading"
          :class="{ 'table__heading--end': column.align === 'end' }"
        >
          {{ column.label }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="row in rows"
        :key="row.id"
        class="table__row"
        v-bind="rowAttrs?.(row)"
        :data-testid="rowAttrs?.(row)?.['data-testid'] ?? rowTestid"
      >
        <td
          v-for="column in columns"
          :key="column.key"
          class="table__cell"
          :class="{ 'table__cell--end': column.align === 'end' }"
        >
          <slot :name="column.key" :row="row" />
        </td>
      </tr>
      <tr v-if="!rows.length">
        <td class="table__empty" :colspan="Math.max(columns.length, 1)">
          <slot name="empty" />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped lang="scss" src="./BaseTable.style.scss"></style>