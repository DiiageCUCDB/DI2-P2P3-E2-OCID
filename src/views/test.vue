<script setup lang="ts">
import { ref } from 'vue'
import { USE_MOCK } from '@/lib/api/client'
import styles from './test.module.scss'

const count = ref(0)
const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'
</script>

<template>
  <main :class="styles.page">
    <section :class="styles.card">
      <h1 :class="styles.title">Test page</h1>
      <p :class="styles.subtitle">If you can read this, the router, Vue and SCSS modules work.</p>

      <div :class="styles.row">
        <span>Mock mode</span>
        <span :class="[styles.badge, USE_MOCK && styles.on]">{{ USE_MOCK ? 'on' : 'off' }}</span>
      </div>
      <div :class="styles.row">
        <span>API URL</span>
        <code>{{ apiUrl }}</code>
      </div>
      <div :class="styles.row">
        <span>Clicks</span>
        <strong>{{ count }}</strong>
      </div>

      <button :class="styles.button" type="button" @click="count++">Click me</button>
    </section>
  </main>
</template>
