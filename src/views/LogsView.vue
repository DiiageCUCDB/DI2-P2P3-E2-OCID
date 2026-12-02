<script setup lang="ts">
import { computed, type Component } from 'vue'
import {
  AlertTriangle,
  ArrowDownToLine,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
} from '@lucide/vue'
import { RouterLink } from 'vue-router'
import AdminView from '@/views/AdminView.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import { useLogs } from '@/composables/useLogs'
import type { LogType } from '@/types'

const {
  search,
  logs,
  total,
  page,
  pageCount,
  pageSize,
  rangeStart,
  rangeEnd,
  loading,
  error,
  refresh,
  previousPage,
  nextPage,
} = useLogs()

const stats = computed(() => [
  {
    label: 'Matching events',
    value: total.value.toLocaleString(),
    detail: 'Across all result pages',
  },
  {
    label: 'Events on this page',
    value: logs.value.length.toLocaleString(),
    detail: `${pageSize} events per page`,
  },
  {
    label: 'Current page',
    value: `${page.value} / ${pageCount.value}`,
    detail: 'Audit log results',
  },
])

const logStyle: Record<LogType, { icon: Component; className: string }> = {
  danger: { icon: Ban, className: 'logs-view__tone--danger' },
  warning: { icon: AlertTriangle, className: 'logs-view__tone--warning' },
  info: { icon: Pencil, className: 'logs-view__tone--info' },
  success: { icon: Check, className: 'logs-view__tone--success' },
}

function getLogType(event: string): LogType {
  const normalizedEvent = event.toLowerCase()
  if (/(failed|denied|revoked|deleted|error|invalid)/.test(normalizedEvent)) return 'danger'
  if (/(warning|blocked|expired|attempt)/.test(normalizedEvent)) return 'warning'
  if (/(created|successful|success|authenticated|completed)/.test(normalizedEvent)) return 'success'
  return 'info'
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? timestamp : date.toLocaleString()
}
</script>

<template>
  <AdminView page="logs">
    <PageIntro page="logs" />
    <div class="logs-view__grid">
      <div v-for="stat in stats" :key="stat.label" class="logs-view__card">
        <div class="logs-view__hint">{{ stat.label }}</div>
        <div class="logs-view__row">
          <span class="logs-view__heading">{{ stat.value }}</span>
        </div>
        <div class="logs-view__summary">{{ stat.detail }}</div>
      </div>
    </div>
    <section class="logs-view__section">
      <div class="logs-view__stack">
        <div class="logs-view__field">
          <Search class="logs-view__icon" :size="18" />
          <input
            v-model="search"
            placeholder="Search events..."
            aria-label="Search events"
            class="logs-view__input"
          />
        </div>
        <button type="button" class="logs-view__button" :disabled="loading" @click="refresh">
          Refresh
        </button>
      </div>
      <div v-if="error" class="logs-view__feedback" role="alert">
        <AlertTriangle :size="17" />
        <span>{{ error }}</span>
      </div>
      <div class="logs-view__scroll">
        <table class="logs-view__table">
          <thead class="logs-view__head">
            <tr>
              <th class="logs-view__head-cell">Event</th>
              <th class="logs-view__head-cell-2">Actor</th>
              <th class="logs-view__head-cell-3">Application</th>
              <th class="logs-view__head-cell-4">IP address</th>
              <th class="logs-view__head-cell-5">Date</th>
            </tr>
          </thead>
          <tbody class="logs-view__body">
            <tr v-if="loading">
              <td colspan="5" class="logs-view__message">Loading audit logs…</td>
            </tr>
            <tr v-else-if="error">
              <td colspan="5" class="logs-view__message">Logs could not be loaded.</td>
            </tr>
            <tr v-else-if="logs.length === 0">
              <td colspan="5" class="logs-view__message">No audit logs match your search.</td>
            </tr>
            <template v-else>
              <tr v-for="log in logs" :key="log.id" class="logs-view__row-2">
                <td class="logs-view__cell">
                  <div class="logs-view__row-3">
                    <span
                      class="logs-view__icon-box"
                      :class="logStyle[getLogType(log.event)].className"
                    >
                      <component :is="logStyle[getLogType(log.event)].icon" :size="16" />
                    </span>
                    <div>
                      <RouterLink
                        :to="{ name: 'log-detail', params: { id: log.id } }"
                        class="logs-view__event-link"
                      >
                        {{ log.event }}
                      </RouterLink>
                      <div class="logs-view__hint-2">{{ log.id }}</div>
                    </div>
                  </div>
                </td>
                <td class="logs-view__cell-2">{{ log.userId ?? 'System' }}</td>
                <td class="logs-view__cell-3">{{ log.applicationId ?? '—' }}</td>
                <td class="logs-view__cell-4">{{ log.ipAddress ?? '—' }}</td>
                <td class="logs-view__cell-5">{{ formatTimestamp(log.timestamp) }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
      <div class="logs-view__pagination">
        <span class="logs-view__pagination-hint">
          Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total.toLocaleString() }} events
        </span>
        <div class="logs-view__pagination-controls">
          <button
            type="button"
            aria-label="Previous page"
            class="logs-view__page-button"
            :disabled="page <= 1 || loading"
            @click="previousPage"
          >
            <ChevronLeft :size="15" />
          </button>
          <span class="logs-view__page-label">Page {{ page }} of {{ pageCount }}</span>
          <button
            type="button"
            aria-label="Next page"
            class="logs-view__page-button"
            :disabled="page >= pageCount || loading"
            @click="nextPage"
          >
            <ChevronRight :size="15" />
          </button>
        </div>
      </div>
    </section>
  </AdminView>
</template>

<style scoped lang="scss" src="./LogsView.style.scss"></style>
