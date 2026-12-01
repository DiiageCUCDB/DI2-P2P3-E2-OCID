<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, errorMessage } from '@/lib/api'
import type { Role } from '@/types'
import styles from './roles-view.module.scss'

const roles = ref<Role[]>([])
const total = ref(0)
const search = ref('')
const loading = ref(false)
const error = ref('')

// Form state: `editingId` is null when creating a role.
const editingId = ref<string | null>(null)
const name = ref('')
const description = ref('')
const scopesText = ref('') // comma or space separated scope names

const isEditing = computed(() => editingId.value !== null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const page = await api.roles.list({ q: search.value })
    roles.value = page.items
    total.value = page.total
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  editingId.value = null
  name.value = ''
  description.value = ''
  scopesText.value = ''
}

function edit(role: Role) {
  editingId.value = role.id
  name.value = role.name
  description.value = role.description ?? ''
  scopesText.value = role.scopes.join(', ')
}

async function save() {
  error.value = ''
  const body = {
    name: name.value,
    description: description.value || null,
    scopes: scopesText.value.split(/[\s,]+/).filter(Boolean),
  }
  try {
    if (editingId.value) await api.roles.update(editingId.value, body)
    else await api.roles.create(body)
    resetForm()
    await load()
  } catch (e) {
    error.value = errorMessage(e)
  }
}

async function remove(role: Role) {
  if (!window.confirm(`Delete the role "${role.name}"?`)) return
  error.value = ''
  try {
    await api.roles.remove(role.id)
    if (editingId.value === role.id) resetForm()
    await load()
  } catch (e) {
    error.value = errorMessage(e) // e.g. 409 when the role is still assigned to users
  }
}

onMounted(load)
</script>

<template>
  <main :class="styles.page">
    <section :class="styles.card">
      <h1 :class="styles.title">Roles</h1>
      <p :class="styles.subtitle">{{ total }} role(s)</p>

      <p v-if="error" :class="styles.error" role="alert">{{ error }}</p>

      <form :class="styles.search" @submit.prevent="load">
        <input v-model="search" type="search" placeholder="Search by name or description" />
        <button type="submit" :class="styles.secondary">Search</button>
      </form>

      <p v-if="loading" :class="styles.muted">Loading…</p>
      <table v-else-if="roles.length" :class="styles.table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Scopes</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="role in roles" :key="role.id">
            <td>
              <strong>{{ role.name }}</strong>
            </td>
            <td>{{ role.description }}</td>
            <td>
              <span v-for="scope in role.scopes" :key="scope" :class="styles.badge">{{
                scope
              }}</span>
            </td>
            <td :class="styles.actions">
              <button type="button" :class="styles.secondary" @click="edit(role)">Edit</button>
              <button type="button" :class="styles.danger" @click="remove(role)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else :class="styles.muted">No role found.</p>

      <form :class="styles.form" @submit.prevent="save">
        <h2>{{ isEditing ? 'Edit role' : 'New role' }}</h2>
        <label>
          Name
          <input v-model="name" required maxlength="100" />
        </label>
        <label>
          Description
          <input v-model="description" maxlength="500" />
        </label>
        <label>
          Scopes (comma separated)
          <input v-model="scopesText" placeholder="openid, profile, users:read" />
        </label>
        <div :class="styles.actions">
          <button type="submit" :class="styles.primary">{{ isEditing ? 'Save' : 'Create' }}</button>
          <button v-if="isEditing" type="button" :class="styles.secondary" @click="resetForm">
            Cancel
          </button>
        </div>
      </form>
    </section>
  </main>
</template>
