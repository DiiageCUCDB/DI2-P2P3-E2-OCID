import { onMounted, ref } from 'vue'
import { useToast } from '@/composables/useToast'
import { api, errorMessage } from '@/lib/api'
import {
  passkeyCancelled,
  passkeyErrorMessage,
  passkeysSupported,
  registerPasskey,
} from '@/lib/passkey'
import type { Passkey } from '@/types'

/** Passkeys of the signed-in account: list, add (WebAuthn ceremony) and remove. */
export function usePasskeys() {
  const { notify } = useToast()

  const supported = passkeysSupported()
  const passkeys = ref<Passkey[]>([])
  const loading = ref(false)
  /** True once the list came back: before that, an empty list means "unknown", not "none". */
  const loaded = ref(false)
  const adding = ref(false)
  const newName = ref('')
  const error = ref('')
  const toRemove = ref<Passkey | null>(null)
  const removing = ref(false)

  async function load() {
    loading.value = true
    error.value = ''
    try {
      passkeys.value = await api.passkeys.list()
      loaded.value = true
    } catch (reason) {
      error.value = errorMessage(reason)
    } finally {
      loading.value = false
    }
  }

  async function add() {
    if (!supported || adding.value) return
    adding.value = true
    error.value = ''
    try {
      const passkey = await registerPasskey(newName.value)
      passkeys.value = [passkey, ...passkeys.value]
      newName.value = ''
      notify('success', `Passkey "${passkey.name}" added.`)
    } catch (reason) {
      if (!passkeyCancelled(reason)) error.value = passkeyErrorMessage(reason)
    } finally {
      adding.value = false
    }
  }

  const askRemove = (passkey: Passkey) => (toRemove.value = passkey)
  const cancelRemove = () => (toRemove.value = null)

  async function confirmRemove() {
    const passkey = toRemove.value
    if (!passkey) return
    removing.value = true
    error.value = ''
    try {
      await api.passkeys.remove(passkey.id)
      passkeys.value = passkeys.value.filter((item) => item.id !== passkey.id)
      notify('success', `Passkey "${passkey.name}" removed.`)
      toRemove.value = null
    } catch (reason) {
      error.value = errorMessage(reason)
    } finally {
      removing.value = false
    }
  }

  onMounted(() => void load())

  return {
    supported,
    passkeys,
    loading,
    loaded,
    adding,
    newName,
    error,
    toRemove,
    removing,
    load,
    add,
    askRemove,
    cancelRemove,
    confirmRemove,
  }
}
