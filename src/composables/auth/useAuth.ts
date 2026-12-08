import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { DEMO_EMAIL, OIDC_CLIENT_NAME } from '@/lib/data/oidc'
import { ROUTES } from '@/types/routes'
import type { AnnexKind } from '@/types'

// Mocked OIDC authorization-code flow. The current screen is the URL (vue-router):
//   password login: /signin -> /2fa (passkey or MFA) -> /consent (first time) -> /auth/callback
//   google login:   /signin -> /consent (first time) -> /auth/callback   (no 2FA, Google handles it)
//   registration:   /register -> /setup-2fa (>= 1 method) -> /consent (first time) -> /auth/callback
// This module keeps the auth data and tells the router guard which steps are reachable.
const state = reactive({
  authenticated: false,
  firstFactor: false,
  registered: false,
  secondFactor: false,
  consented: false,
  identity: DEMO_EMAIL,
  notice: '',
})

// Route guard: a step can't be opened directly by URL before the previous one is done.
export function resolveAuthRoute(path: string): string | true {
  if (state.authenticated) return path === ROUTES.users ? true : ROUTES.users
  if (path === ROUTES.users) return ROUTES.signin

  const blocked =
    (path === ROUTES.twofactor && !state.firstFactor) ||
    (path === ROUTES.setup2fa && !state.registered) ||
    (path === ROUTES.consent && !state.secondFactor) ||
    (path === ROUTES.callback && !(state.secondFactor && state.consented))

  return blocked ? ROUTES.signin : true
}

const resetSteps = () => {
  state.firstFactor = false
  state.registered = false
  state.secondFactor = false
}

export function useAuth() {
  const router = useRouter()

  const afterVerified = () => router.push(state.consented ? ROUTES.callback : ROUTES.consent)

  return {
    state,
    // First factor (password) accepted by the (mock) identity provider.
    authenticate: (email?: string) => {
      if (email) state.identity = email
      state.notice = ''
      state.firstFactor = true
      return router.push(ROUTES.twofactor)
    },
    // Federated login (Google): the provider already did MFA, so skip our 2FA.
    authenticateFederated: (email?: string) => {
      if (email) state.identity = email
      state.notice = ''
      state.firstFactor = true
      state.secondFactor = true
      return afterVerified()
    },
    // Second factor (passkey or MFA code) verified.
    completeTwoFactor: () => {
      state.secondFactor = true
      return afterVerified()
    },
    cancelTwoFactor: () => {
      state.firstFactor = false
      return router.push(ROUTES.signin)
    },
    // Account created: go enroll a second factor.
    register: (email: string) => {
      state.identity = email
      state.notice = ''
      state.registered = true
      return router.push(ROUTES.setup2fa)
    },
    // At least one 2FA method enrolled.
    completeSetup: () => {
      state.secondFactor = true
      return afterVerified()
    },
    openRegister: () => router.push(ROUTES.register),
    openSignIn: () => router.push(ROUTES.signin),
    allow: () => {
      state.consented = true
      return router.push(ROUTES.callback)
    },
    deny: () => {
      state.notice = `Access denied: you declined to authorize ${OIDC_CLIENT_NAME}.`
      resetSteps()
      return router.push(ROUTES.signin)
    },
    completeCallback: () => {
      state.authenticated = true
      return router.replace(ROUTES.users)
    },
    logout: () => {
      state.authenticated = false
      resetSteps()
      state.notice = ''
      return router.replace(ROUTES.signin)
    },
    openAnnex: (kind: AnnexKind) => router.push(ROUTES[kind]),
    closeAnnex: () => {
      // vue-router records the previous location in history.state.back.
      if (window.history.state?.back) router.back()
      else void router.replace(ROUTES.signin)
    },
  }
}
