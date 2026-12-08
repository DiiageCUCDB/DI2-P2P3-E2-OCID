<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { computed } from 'vue'
import { AuthShell } from '@/components/ui'
import { useAuth } from '@/composables/auth/useAuth'
import { ANNEX_CONTENT } from '@/lib/data/annex-content'
import type { AnnexKind } from '@/types'

// Terms, privacy and help pages reachable from the sign-in footer.
const props = defineProps<{ kind: AnnexKind }>()

const { closeAnnex } = useAuth()
const page = computed(() => ANNEX_CONTENT[props.kind])
</script>

<template>
  <AuthShell wide>
    <button type="button" class="annex-view__button" @click="closeAnnex">
      <ArrowLeft :size="16" /> Back
    </button>
    <h1 class="annex-view__title">{{ page.title }}</h1>
    <p class="annex-view__text">{{ page.updated }}</p>
    <div class="annex-view__box">
      <section v-for="section in page.sections" :key="section.heading">
        <h2 class="annex-view__title-2">{{ section.heading }}</h2>
        <p class="annex-view__text-2">{{ section.body }}</p>
      </section>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="./AnnexView.style.scss"></style>
