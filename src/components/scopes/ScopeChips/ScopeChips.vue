<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ scopes: readonly string[]; limit?: number }>(), {
  limit: 4,
})

const shown = computed(() => props.scopes.slice(0, props.limit))
const hidden = computed(() => props.scopes.slice(props.limit))
</script>

<template>
  <ul v-if="scopes.length" class="scope-chips" :aria-label="`${scopes.length} scopes`">
    <li v-for="scope in shown" :key="scope" class="scope-chips__chip">{{ scope }}</li>
    <li
      v-if="hidden.length"
      class="scope-chips__chip scope-chips__chip--more"
      :title="hidden.join(', ')"
    >
      +{{ hidden.length }}
    </li>
  </ul>
  <span v-else class="scope-chips__empty">No scopes</span>
</template>

<style scoped lang="scss" src="./ScopeChips.style.scss"></style>
