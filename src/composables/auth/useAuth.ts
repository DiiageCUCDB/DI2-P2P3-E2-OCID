import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { DEMO_EMAIL, OIDC_CLIENT_NAME } from '@/lib/data/oidc'
import { ROUTES } from '@/types/routes'
import type { AnnexKind, LoginResult } from '@/types'

// Mocked OIDC authorization-code flow. The current screen is the URL (vue-router):
//   password login: /signin -> /2fa (authenticator code) -> /consent (first time) -> /auth/callback
//                   first sign-in : /signin -> /setup-2fa (QR code + first code) -> /consent ...
//   google login:   /signin -> /consent (first time) -> /auth/callback   (no 2FA, Google handles it)
//   registration:   /register -> /setup-2fa -> /consent (first time) -> /auth/callback
// This module keeps the auth data and tells the router guard which steps are reachable.
const state = reactive({
  authenticated: false,
  firstFactor: false,
  firstConnexion: false,
  mfaToken: '',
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
    (path === ROUTES.twofactor && !(state.firstFactor && !state.firstConnexion)) ||
    (path === ROUTES.setup2fa &&
      !(state.registered || (state.firstFactor && state.firstConnexion))) ||
    (path === ROUTES.consent && !state.secondFactor) ||
    (path === ROUTES.callback && !(state.secondFactor && state.consented))

  return blocked ? ROUTES.signin : true
}

const resetSteps = () => {
  state.firstFactor = false
  state.firstConnexion = false
  state.mfaToken = ''
  state.registered = false
  state.secondFactor = false
}

export function useAuth() {
  const router = useRouter()

  const afterVerified = () => router.push(state.consented ? ROUTES.callback : ROUTES.consent)

  return {
    state,
    // First factor (password) accepted: the API answers with the mfaToken and firstConnexion.
    authenticate: (email: string | undefined, result: LoginResult) => {
      if (email) state.identity = email
      state.notice = ''
      state.firstFactor = true
      state.firstConnexion = result.firstConnexion
      state.mfaToken = result.mfaToken
      return router.push(result.firstConnexion ? ROUTES.setup2fa : ROUTES.twofactor)
    },
    // Second factor (authenticator code) verified.
    completeTwoFactor: () => {
      state.secondFactor = true
      state.mfaToken = ''
      return afterVerified()
    },
    // Back to the password step (also used when the mfaToken is missing or expired).
    cancelTwoFactor: () => {
      state.firstFactor = false
      state.firstConnexion = false
      state.registered = false
      state.mfaToken = ''
      return router.push(ROUTES.signin)
    },
    // Account created: go enroll a second factor.
    register: (email: string, mfaToken: string) => {
      state.identity = email
      state.notice = ''
      state.registered = true
      state.mfaToken = mfaToken
      return router.push(ROUTES.setup2fa)
    },
    // Authenticator configured: the first code was accepted.
    completeSetup: () => {
      state.secondFactor = true
      state.mfaToken = ''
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
    restoreFromRedirect: (firstConnexion: boolean) => {
      const params = new URLSearchParams(window.location.hash.slice(1))
      const token = params.get('mfa')
      if (!token) return
      state.mfaToken = token
      state.firstFactor = true
      state.firstConnexion = firstConnexion
      const email = params.get('email')
      if (email) state.identity = email
      window.history.replaceState(window.history.state, '', window.location.pathname)
    },
  }
}
