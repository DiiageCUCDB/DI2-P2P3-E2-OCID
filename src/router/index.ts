import { createRouter, createWebHistory } from 'vue-router'
// import { resolveAuthRoute } from '@/hooks/useAuth'
import { ROUTES } from '@/types/routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // {
    //   path: ROUTES.home,
    //   name: 'home',
    //   component: () => import('@/views/AdminView.vue'),
    //   meta: { title: 'Console' },
    // },
    // {
    //   path: ROUTES.signin,
    //   name: 'signin',
    //   component: () => import('@/views/SignInView.vue'),
    //   meta: { title: 'Sign in' },
    // },
    // {
    //   path: ROUTES.register,
    //   name: 'register',
    //   component: () => import('@/views/RegisterView.vue'),
    //   meta: { title: 'Create your account' },
    // },
    // {
    //   path: ROUTES.setup2fa,
    //   name: 'setup2fa',
    //   component: () => import('@/views/SetupTwoFactorView.vue'),
    //   meta: { title: 'Set up two-factor authentication' },
    // },
    // {
    //   path: ROUTES.twofactor,
    //   name: 'twofactor',
    //   component: () => import('@/views/TwoFactorView.vue'),
    //   meta: { title: 'Verify it’s you' },
    // },
    // {
    //   path: ROUTES.consent,
    //   name: 'consent',
    //   component: () => import('@/views/ConsentView.vue'),
    //   meta: { title: 'Authorize access' },
    // },
    // {
    //   path: ROUTES.callback,
    //   name: 'callback',
    //   component: () => import('@/views/CallbackView.vue'),
    //   meta: { title: 'Signing you in' },
    // },
    // {
    //   path: ROUTES.terms,
    //   name: 'terms',
    //   component: () => import('@/views/AnnexView.vue'),
    //   props: { kind: 'terms' },
    //   meta: { title: 'Terms of use' },
    // },
    // {
    //   path: ROUTES.privacy,
    //   name: 'privacy',
    //   component: () => import('@/views/AnnexView.vue'),
    //   props: { kind: 'privacy' },
    //   meta: { title: 'Privacy & cookies' },
    // },
    // {
    //   path: ROUTES.help,
    //   name: 'help',
    //   component: () => import('@/views/AnnexView.vue'),
    //   props: { kind: 'help' },
    //   meta: { title: 'Help' },
    // },
    // { path: '/:pathMatch(.*)*', redirect: ROUTES.signin },
  ],
})

// router.beforeEach((to) => resolveAuthRoute(to.path))

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} · AccessFlow` : 'AccessFlow'
})

export default router
