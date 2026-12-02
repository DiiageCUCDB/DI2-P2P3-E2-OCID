<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { AlertTriangle, ArrowLeft } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminView from '@/views/AdminView.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import { api, errorMessage } from '@/lib/api'
import { ROUTES } from '@/types/routes'
import type { LogEntry } from '@/types'

const route = useRoute()
const log = ref<LogEntry | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

let latestRequestId = 0

async function load(id: string) {
  const requestId = ++latestRequestId
  loading.value = true
  error.value = null
  log.value = null

  try {
    const result = await api.logs.getById(id)
    if (requestId === latestRequestId) log.value = result
  } catch (cause) {
    if (requestId === latestRequestId) error.value = errorMessage(cause)
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

watch(
  () => route.params.id,
  (id) => {
    const logId = Array.isArray(id) ? (id[0] ?? '') : (id ?? '')
    void load(logId)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  latestRequestId++
})

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? timestamp : date.toLocaleString()
}
</script>

<template>
  <AdminView page="logs">
    <PageIntro page="logs">
      <template #action>
        <RouterLink :to="ROUTES.logs" class="log-detail__back">
          <ArrowLeft :size="16" />
          Back to logs
        </RouterLink>
      </template>
    </PageIntro>

    <section class="log-detail__card" aria-label="Audit log details">
      <p v-if="loading" class="log-detail__feedback" role="status">Loading log details…</p>
      <div v-else-if="error" class="log-detail__feedback log-detail__feedback--error" role="alert">
        <AlertTriangle :size="18" />
        <span>{{ error }}</span>
      </div>
      <article v-else-if="log">
        <header class="log-detail__header">
          <p class="log-detail__eyebrow">Audit event</p>
          <h2 class="log-detail__title">{{ log.event }}</h2>
          <p class="log-detail__id">{{ log.id }}</p>
        </header>

        <dl class="log-detail__grid">
          <div class="log-detail__field">
            <dt class="log-detail__label">Date</dt>
            <dd class="log-detail__value">{{ formatTimestamp(log.timestamp) }}</dd>
          </div>
          <div class="log-detail__field">
            <dt class="log-detail__label">Actor</dt>
            <dd class="log-detail__value">{{ log.userId ?? 'System' }}</dd>
          </div>
          <div class="log-detail__field">
            <dt class="log-detail__label">Application</dt>
            <dd class="log-detail__value">{{ log.applicationId ?? '—' }}</dd>
          </div>
          <div class="log-detail__field">
            <dt class="log-detail__label">IP address</dt>
            <dd class="log-detail__value">{{ log.ipAddress ?? '—' }}</dd>
          </div>
        </dl>
      </article>
    </section>
  </AdminView>
</template>

<style scoped lang="scss" src="./LogDetailView.style.scss"></style>
