<script setup lang="ts">
import BaseIconButton from '@/components/ui/BaseIconButton/BaseIconButton.vue'
import { Plus, Search, X } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useScopes } from '@/composables/scope/useScopes'
import { scopeOptionsFor } from '@/lib/data/scopes'
import type { ScopeOption } from '@/types'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    /** Hint shown while nothing is selected. */
    emptyText?: string
  }>(),
  { disabled: false, emptyText: 'Use “Add scopes” to grant permissions to this role.' },
)

/** Names of the ticked scopes. */
const model = defineModel<string[]>({ default: () => [] })
const { scopes, loading: scopesLoading, error: scopesError, reload: reloadScopes } = useScopes()

type ScopeGroup = { name: string; options: ScopeOption[]; isNamespace: boolean }

const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const open = ref(false)
const query = ref('')

const sortedOptions = computed(() =>
  scopeOptionsFor(scopes.value, model.value).sort((a, b) => a.name.localeCompare(b.name)),
)

const selectedOptions = computed(() =>
  sortedOptions.value.filter((option) => model.value.includes(option.name)),
)

/** Options matching the search box (name or description). */
const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return sortedOptions.value
  return sortedOptions.value.filter(
    (option) =>
      option.name.toLowerCase().includes(q) || option.description.toLowerCase().includes(q),
  )
})

const groups = computed(() => {
  const namespaces = new Map<string, ScopeGroup>()
  const standalone: ScopeGroup[] = []

  for (const option of filteredOptions.value) {
    const separator = option.name.indexOf(':')
    if (separator <= 0) {
      standalone.push({ name: option.name, options: [option], isNamespace: false })
      continue
    }

    const name = option.name.slice(0, separator)
    const group = namespaces.get(name)
    if (group) group.options.push(option)
    else namespaces.set(name, { name, options: [option], isNamespace: true })
  }

  return [...standalone, ...namespaces.values()].sort((a, b) => a.name.localeCompare(b.name))
})

function selectedCount(group: ScopeGroup) {
  return group.options.filter((option) => model.value.includes(option.name)).length
}

function isGroupSelected(group: ScopeGroup) {
  return selectedCount(group) === group.options.length
}

function isGroupIndeterminate(group: ScopeGroup) {
  const selected = selectedCount(group)
  return selected > 0 && selected < group.options.length
}

function toggle(name: string) {
  model.value = model.value.includes(name)
    ? model.value.filter((selected) => selected !== name)
    : [...model.value, name]
}

function toggleGroup(group: ScopeGroup) {
  const names = new Set(group.options.map((option) => option.name))
  if (group.options.every((option) => model.value.includes(option.name))) {
    model.value = model.value.filter((name) => !names.has(name))
  } else {
    const selected = new Set(model.value)
    model.value = [
      ...model.value,
      ...group.options.map((option) => option.name).filter((name) => !selected.has(name)),
    ]
  }
}

const selectAll = () => (model.value = sortedOptions.value.map((option) => option.name))
const clear = () => (model.value = [])

function close(returnFocus = false) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function onPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) close()
}

watch(open, async (isOpen) => {
  if (isOpen) {
    document.addEventListener('pointerdown', onPointerDown)
    await nextTick()
    searchInput.value?.focus()
  } else {
    document.removeEventListener('pointerdown', onPointerDown)
    query.value = ''
  }
})

onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="root" class="scope-picker" @keydown.esc="close(true)">
    <div class="scope-picker__panel">
      <header class="scope-picker__bar">
        <span class="scope-picker__title">
          Selected
          <span class="scope-picker__badge" data-testid="scope-count">{{ model.length }}</span>
        </span>

        <div class="scope-picker__menu">
          <button
            ref="trigger"
            type="button"
            class="scope-picker__add"
            aria-haspopup="true"
            :aria-expanded="open"
            :disabled="props.disabled"
            data-testid="scope-add"
            @click="open = !open"
          >
            <Plus :size="16" />
            Add scopes
          </button>

          <div v-if="open" class="scope-picker__dropdown" role="dialog" aria-label="Select scopes">
            <p class="scope-picker__dropdown-title">Select scopes</p>

            <label class="scope-picker__search">
              <Search :size="16" class="scope-picker__search-icon" />
              <input
                ref="searchInput"
                v-model="query"
                type="search"
                class="scope-picker__search-input"
                placeholder="Search"
                aria-label="Search scopes"
              />
            </label>

            <div class="scope-picker__list">
              <p v-if="scopesLoading" class="scope-picker__no-result">Loading scopes…</p>
              <div v-else-if="scopesError" class="scope-picker__no-result" role="alert">
                {{ scopesError }}
                <button type="button" class="scope-picker__tool" @click="reloadScopes">
                  Try again
                </button>
              </div>
              <template v-else>
                <p v-if="!groups.length" class="scope-picker__no-result">No scope matches.</p>

                <section
                  v-for="group in groups"
                  :key="group.name"
                  data-testid="scope-group"
                  :data-scope-group="group.name"
                >
                  <label
                    v-if="group.isNamespace"
                    :data-testid="`scope-parent-${group.name}`"
                    class="scope-picker__item scope-picker__item--parent"
                  >
                    <input
                      type="checkbox"
                      class="scope-picker__checkbox"
                      :checked="isGroupSelected(group)"
                      :indeterminate="isGroupIndeterminate(group)"
                      :aria-checked="isGroupIndeterminate(group) ? 'mixed' : isGroupSelected(group)"
                      :aria-label="`Toggle all ${group.name} scopes`"
                      @change="toggleGroup(group)"
                    />
                    <span class="scope-picker__item-name">{{ group.name }}</span>
                    <span class="scope-picker__item-count">
                      {{ selectedCount(group) }} of {{ group.options.length }}
                    </span>
                  </label>

                  <template v-if="group.isNamespace">
                    <label
                      v-for="option in group.options"
                      :key="option.name"
                      :data-scope="option.name"
                      data-testid="scope-child"
                      class="scope-picker__item scope-picker__item--nested"
                    >
                      <input
                        type="checkbox"
                        class="scope-picker__checkbox"
                        :aria-label="`Toggle ${option.name}`"
                        :checked="model.includes(option.name)"
                        @change="toggle(option.name)"
                      />
                      <span class="scope-picker__item-name">
                        {{ option.name.slice(group.name.length + 1) }}
                      </span>
                    </label>
                  </template>

                  <label
                    v-else
                    :data-scope="group.name"
                    data-testid="scope-child"
                    class="scope-picker__item"
                  >
                    <input
                      type="checkbox"
                      class="scope-picker__checkbox"
                      :aria-label="`Toggle ${group.name}`"
                      :checked="model.includes(group.name)"
                      @change="toggle(group.name)"
                    />
                    <span class="scope-picker__item-name">{{ group.name }}</span>
                  </label>
                </section>
              </template>
            </div>

            <footer class="scope-picker__dropdown-footer">
              <button
                type="button"
                class="scope-picker__tool"
                :disabled="model.length === sortedOptions.length"
                @click="selectAll"
              >
                Select all
              </button>
              <button
                type="button"
                class="scope-picker__tool"
                :disabled="model.length === 0"
                @click="clear"
              >
                Clear
              </button>
            </footer>
          </div>
        </div>
      </header>

      <div v-if="!selectedOptions.length" class="scope-picker__empty" data-testid="scope-empty">
        <p class="scope-picker__empty-title">No scopes</p>
        <p class="scope-picker__empty-text">{{ props.emptyText }}</p>
      </div>

      <ul v-else class="scope-picker__selected">
        <li
          v-for="option in selectedOptions"
          :key="option.name"
          class="scope-picker__selected-item"
          data-testid="scope-selected"
          :data-scope="option.name"
        >
          <span class="scope-picker__row-text">
            <span class="scope-picker__name">{{ option.name }}</span>
            <span class="scope-picker__description">{{ option.description }}</span>
          </span>
          <BaseIconButton
            class="scope-picker__remove"
            :label="`Remove ${option.name}`"
            :disabled="props.disabled"
            @click="toggle(option.name)"
          >
            <X :size="16" />
          </BaseIconButton>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./ScopePicker.style.scss"></style>
