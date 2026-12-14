<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import BaseTable from '@/components/ui/BaseTable/BaseTable.vue'
import type { TableColumn } from '@/types/table'
import AlertBanner from '@/components/ui/AlertBanner/AlertBanner.vue'
import { computed, type Component } from 'vue'
import { AlertTriangle, Ban, Check, Pencil, Search } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { PageIntro, TablePagination } from '@/components/ui'
import { useLogs } from '@/composables/logs/useLogs'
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
  goToPage,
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
const columns: TableColumn[] = [
  { key: 'event', label: 'Event' },
  { key: 'actor', label: 'Actor' },
  { key: 'application', label: 'Application' },
  { key: 'ip', label: 'IP address' },
  { key: 'date', label: 'Date' },
]
</script>

<template>
  <PageIntro page="logs" />
  <div class="logs-view__grid">
    <div v-for="stat in stats" :key="stat.label" class="logs-view__stat">
      <div class="logs-view__stat-label">{{ stat.label }}</div>
      <div class="logs-view__stat-header">
        <span class="logs-view__heading">{{ stat.value }}</span>
      </div>
      <div class="logs-view__summary">{{ stat.detail }}</div>
    </div>
  </div>
  <section class="logs-view__panel">
    <div class="logs-view__toolbar">
      <div class="logs-view__search">
        <Search class="logs-view__icon" :size="18" />
        <input
          v-model="search"
          placeholder="Search events..."
          aria-label="Search events"
          class="logs-view__input"
        />
      </div>
      <BaseButton variant="secondary" :disabled="loading" @click="refresh"> Refresh </BaseButton>
    </div>
    <AlertBanner v-if="error" class="logs-view__alert">{{ error }}</AlertBanner>
    <div class="logs-view__scroll">
      <BaseTable
        class="logs-view__table"
        :columns="columns"
        :rows="loading || error ? [] : logs"
        row-testid="log-row"
        :row-attrs="(log) => ({ 'data-type': getLogType(log.event) })"
      >
        <template #event="{ row: log }">
          <div class="logs-view__event">
            <span class="logs-view__icon-box" :class="logStyle[getLogType(log.event)].className">
              <component :is="logStyle[getLogType(log.event)].icon" :size="16" />
            </span>
            <div>
              <RouterLink
                :to="{ name: 'log-detail', params: { id: log.id } }"
                class="logs-view__event-link"
              >
                {{ log.event }}
              </RouterLink>
              <div class="logs-view__event-id">{{ log.id }}</div>
            </div>
          </div>
        </template>
        <template #actor="{ row: log }"
          ><span class="logs-view__actor">{{ log.userId ?? 'System' }}</span></template
        >
        <template #application="{ row: log }"
          ><span class="logs-view__application">{{ log.applicationId ?? '—' }}</span></template
        >
        <template #ip="{ row: log }"
          ><span class="logs-view__ip">{{ log.ipAddress ?? '—' }}</span></template
        >
        <template #date="{ row: log }"
          ><span class="logs-view__date">{{ formatTimestamp(log.timestamp) }}</span></template
        >
        <template #empty>
          <div class="logs-view__message">
            {{
              loading
                ? 'Loading audit logs…'
                : error
                  ? 'Logs could not be loaded.'
                  : 'No audit logs match your search.'
            }}
          </div>
        </template>
      </BaseTable>
    </div>
    <TablePagination
      :count="`Showing ${rangeStart}–${rangeEnd} of ${total.toLocaleString()} events`"
      :page="page"
      :page-count="pageCount"
      @update:page="goToPage"
    />
  </section>
</template>

<style scoped lang="scss" src="./LogsView.style.scss"></style>
