<script setup lang="ts" generic="T extends { id: string | number }">
defineProps<{ items: T[] }>()
defineSlots<{ default: (props: { item: T }) => unknown; empty?: () => unknown }>()
</script>

<template>
  <ul v-if="items.length">
    <li v-for="item in items" :key="item.id">
      <slot :item="item" />
    </li>
  </ul>
  <slot v-else name="empty" />
</template>
