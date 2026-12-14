<script setup lang="ts">
defineProps<{ email: string }>()
</script>

<template>
  <div class="account-chip">
    <slot name="leading">
      <span class="account-chip__eyebrow">
        {{ email[0] }}
      </span>
    </slot>
    <span class="account-chip__email">{{ email }}</span>
  </div>
</template>

<style scoped lang="scss" src="./AccountChip.style.scss"></style>
