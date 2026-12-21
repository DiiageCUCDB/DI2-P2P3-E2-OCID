<script setup lang="ts">
import BaseList from '@/components/ui/BaseList/BaseList.vue'
import BaseButton from '@/components/ui/BaseButton/BaseButton.vue'
import { Loader2, RotateCw } from '@lucide/vue'
import { AlertBanner } from '@/components/ui'
import { useAccountApplications } from '@/composables/account/useAccountApplications'

const { profile, loading, error, load } = useAccountApplications()
</script>

<template>
  <div class="connector-applications-view">
    <AlertBanner v-if="error">
      {{ error }}
      <template #action>
        <BaseButton variant="secondary" @click="load"> <RotateCw :size="15" /> Retry </BaseButton>
      </template>
    </AlertBanner>

    <div v-if="loading" class="connector-applications-view__loading" role="status">
      <Loader2 :size="20" class="connector-applications-view__spinner" />
      Loading applications and scopes...
    </div>

    <section
      v-else-if="profile"
      class="connector-applications-view__card"
      aria-label="Applications and scopes"
    >
      <h2 class="connector-applications-view__title">Applications and scopes</h2>
      <p class="connector-applications-view__email">{{ profile.email }}</p>

      <div v-if="profile.applications.length" class="connector-applications-view__list">
        <BaseList :items="profile.applications" class="connector-applications-view__list">
          <template #default="{ item: application }">
            <div class="connector-applications-view__application">
              <div class="connector-applications-view__heading">
                <h3>{{ application.name }}</h3>
                <span>{{ application.clientId }}</span>
              </div>
              <p v-if="application.scopes.length" class="connector-applications-view__scopes">
                {{ application.scopes.join(', ') }}
              </p>
              <p v-else class="connector-applications-view__scopes">No scopes assigned</p>
            </div>
          </template>
        </BaseList>
      </div>
      <p v-else class="connector-applications-view__empty">
        No applications are assigned to this account.
      </p>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./AccountApplicationsView.style.scss"></style>
