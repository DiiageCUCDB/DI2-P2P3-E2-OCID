<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import { Search } from '@lucide/vue'
import { AlertBanner, LoadingState, PageIntro, TablePagination } from '@/components/ui'
import { useScopes } from '@/composables/scope/useScopes'

const { pageItems, search, page, pageCount, loading, error, searching, countLabel, reload } =
  useScopes()
</script>

<template>
  <PageIntro page="scopes" />

  <section class="scopes-view__card">
    <div class="scopes-view__toolbar">
      <div class="scopes-view__search">
        <Search :size="18" class="scopes-view__search-icon" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          placeholder="Search by name..."
          aria-label="Search scopes"
          class="scopes-view__search-input"
          data-testid="search"
        />
      </div>
    </div>

    <div v-if="error" class="scopes-view__feedback">
      <AlertBanner>
        {{ error }}
        <template #action>
          <BaseButton variant="secondary" @click="reload">Try again</BaseButton>
        </template>
      </AlertBanner>
    </div>

    <div
      class="scopes-view__scroll"
      :class="{ 'scopes-view__scroll--busy': loading && pageItems.length > 0 }"
      :aria-busy="loading"
    >
      <table class="scopes-view__table" data-testid="scopes-table">
        <thead class="scopes-view__head">
          <tr>
            <th class="scopes-view__th">Name</th>
            <th class="scopes-view__th">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="scope in pageItems"
            :key="scope.id"
            class="scopes-view__row"
            data-testid="scope-row"
          >
            <td class="scopes-view__cell">
              <code class="scopes-view__name">{{ scope.name }}</code>
            </td>
            <td class="scopes-view__cell scopes-view__cell--description">
              <span
                v-if="scope.description"
                class="scopes-view__description"
                :title="scope.description"
              >
                {{ scope.description }}
              </span>
              <span v-else class="scopes-view__none">No description</span>
            </td>
          </tr>

          <tr v-if="pageItems.length === 0 && loading">
            <td colspan="2"><LoadingState label="Loading scopes…" /></td>
          </tr>
          <tr v-else-if="pageItems.length === 0 && !error">
            <td colspan="2" class="scopes-view__empty" data-testid="empty">
              {{ searching ? 'No scope matches your search.' : 'No scopes yet.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <TablePagination v-model:page="page" :page-count="pageCount" :count="countLabel" />
  </section>
</template>

<style scoped lang="scss" src="./ScopesView.style.scss"></style>
