<script setup lang="ts">
withDefaults(defineProps<{ label: string; placeholder: string; type?: string }>(), {
  type: 'text',
})

const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="form-field">
    <span class="form-field__text">{{ label }}</span>
    <input
      v-model="model"
      required
      :type="type"
      :placeholder="placeholder"
      class="form-field__input"
    />
  </label>
</template>

<style scoped lang="scss" src="./FormField.style.scss"></style>
