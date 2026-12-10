import { onMounted, ref } from 'vue'
import { api, errorMessage } from '@/lib/api'
import type { AccountProfile } from '@/types'

export function useAccountApplications() {
  const profile = ref<AccountProfile | null>(null)
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''

    try {
      profile.value = await api.account.me(false)
    } catch (reason) {
      error.value = errorMessage(reason)
    } finally {
      loading.value = false
    }
  }

  onMounted(() => void load())

  return { profile, loading, error, load }
}
