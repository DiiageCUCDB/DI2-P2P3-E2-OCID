<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    placeholder: string
    type?: string
    /** Validation message shown under the field (also marks it invalid). */
    error?: string
    maxlength?: number
    /** Renders a textarea (with a character counter when `maxlength` is set) instead of an input. */
    multiline?: boolean
    required?: boolean
    autocomplete?: string
  }>(),
  { type: 'text', error: '', multiline: false, required: true },
)

const model = defineModel<string>({ default: '' })

const id = useId()
const errorId = computed(() => `${id}-error`)
const describedBy = computed(() => (props.error ? errorId.value : undefined))
</script>

<template>
  <div class="form-field">
    <label :for="id" class="form-field__label">{{ label }}</label>
    <textarea
      v-if="multiline"
      :id="id"
      v-model="model"
      rows="4"
      :required="required"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :aria-invalid="!!error"
      :aria-describedby="describedBy"
      class="form-field__input form-field__input--multiline"
      :class="{ 'form-field__input--invalid': error }"
    />
    <input
      v-else
      :id="id"
      v-model="model"
      :required="required"
      :maxlength="maxlength"
      :type="type"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :aria-invalid="!!error"
      :aria-describedby="describedBy"
      class="form-field__input"
      :class="{ 'form-field__input--invalid': error }"
    />
    <div v-if="error || (multiline && maxlength)" class="form-field__footer">
      <p v-if="error" :id="errorId" class="form-field__error">{{ error }}</p>
      <span v-if="multiline && maxlength" class="form-field__count">
        {{ model.length }} / {{ maxlength }}
      </span>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./FormField.style.scss"></style>
