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
    <button type="button" class="auth-form__button" @click="closeAnnex">
      <ArrowLeft :size="16" /> Back
    </button>
    <h1 class="auth-form__title">{{ page.title }}</h1>
    <p class="annex-view__updated-at">{{ page.updated }}</p>
    <div class="annex-view__sections">
      <section v-for="section in page.sections" :key="section.heading">
        <h2 class="annex-view__section-title">{{ section.heading }}</h2>
        <p class="annex-view__section-body">{{ section.body }}</p>
      </section>
    </div>
  </AuthShell>
</template>

<style scoped lang="scss" src="@/styles/auth.scss"></style>
<style scoped lang="scss" src="./AnnexView.style.scss"></style>
