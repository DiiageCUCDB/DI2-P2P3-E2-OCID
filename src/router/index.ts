import { createRouter, createWebHistory } from 'vue-router'
import { api, ApiError } from '@/lib/api'
import type { Page } from '@/types'
import { ACCOUNT_ROUTES, ROUTES } from '@/types/routes'

declare module 'vue-router' {
  interface RouteMeta {
    /** Tab title, completed with the app name. */
    title?: string
    /** Sidebar entry highlighted while the route is active. */
    page?: Page
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.signin,
      name: 'signin',
      component: () => import('@/views/auth/sign/SignInView.vue'),
      meta: { title: 'Sign in' },
    },
    {
      path: ROUTES.register,
      name: 'register',
      component: () => import('@/views/auth/register/RegisterView.vue'),
      meta: { title: 'Create your account' },
    },
    {
      path: ROUTES.setup2fa,
      name: 'setup2fa',
      component: () => import('@/views/auth/2fa/SetupTwoFactorView.vue'),
      meta: { title: 'Set up two-factor authentication' },
    },
    {
      path: ROUTES.twofactor,
      name: 'twofactor',
      component: () => import('@/views/auth/2fa/TwoFactorView.vue'),
      meta: { title: 'Verify it’s you' },
    },
    {
      path: ROUTES.consent,
      name: 'consent',
      component: () => import('@/views/auth/consent/ConsentView.vue'),
      meta: { title: 'Authorize access' },
    },
    {
      path: ROUTES.callback,
      name: 'callback',
      component: () => import('@/views/auth/callback/CallbackView.vue'),
      meta: { title: 'Signing you in' },
    },
    {
      path: ROUTES.terms,
      name: 'terms',
      component: () => import('@/views/auth/annex/AnnexView.vue'),
      props: { kind: 'terms' },
      meta: { title: 'Terms of use' },
    },
    {
      path: ROUTES.privacy,
      name: 'privacy',
      component: () => import('@/views/auth/annex/AnnexView.vue'),
      props: { kind: 'privacy' },
      meta: { title: 'Privacy & cookies' },
    },
    {
      path: ROUTES.help,
      name: 'help',
      component: () => import('@/views/auth/annex/AnnexView.vue'),
      props: { kind: 'help' },
      meta: { title: 'Help' },
    },
    // Signed-in area: one sidebar + header shared by every page below, which keep their own URL.
    {
      path: '/',
      component: () => import('@/layout/AdminLayoutView.vue'),
      children: [
        { path: '', redirect: ROUTES.signin },
        {
          path: ROUTES.roles,
          name: 'roles',
          component: () => import('@/views/role/RolesView.vue'),
          meta: { title: 'Roles', page: 'roles' },
        },
        // Declared before `:id` so that "create" is never read as a role id.
        {
          path: `${ROUTES.roles}/create`,
          name: 'role-create',
          component: () => import('@/views/role/RoleFormView.vue'),
          meta: { title: 'New role', page: 'roles' },
        },
        {
          path: `${ROUTES.roles}/:id`,
          name: 'role-detail',
          component: () => import('@/views/role/RoleDetailView.vue'),
          meta: { title: 'Role', page: 'roles' },
        },
        {
          path: `${ROUTES.roles}/:id/edit`,
          name: 'role-edit',
          component: () => import('@/views/role/RoleFormView.vue'),
          meta: { title: 'Edit role', page: 'roles' },
        },
        {
          path: ROUTES.applications,
          name: 'applications',
          component: () => import('@/views/application/ApplicationsView.vue'),
          meta: { title: 'Applications', page: 'applications' },
        },
        // Declared before `:id` so that "create" is never read as an application id.
        {
          path: `${ROUTES.applications}/create`,
          name: 'application-create',
          component: () => import('@/views/application/ApplicationFormView.vue'),
          meta: { title: 'New application', page: 'applications' },
        },
        {
          path: `${ROUTES.applications}/:id`,
          name: 'application-detail',
          component: () => import('@/views/application/ApplicationDetailView.vue'),
          meta: { title: 'Application', page: 'applications' },
        },
        {
          path: `${ROUTES.applications}/:id/edit`,
          name: 'application-edit',
          component: () => import('@/views/application/ApplicationFormView.vue'),
          meta: { title: 'Edit application', page: 'applications' },
        },
        {
          path: ROUTES.users,
          name: 'user',
          component: () => import('@/views/user/UserView.vue'),
          meta: { title: 'Users', page: 'users' },
        },
        {
          path: ROUTES.account,
          name: 'account',
          component: () => import('@/layout/AccountAreaView.vue'),
          meta: { title: 'Account', page: 'account' },
          children: [
            {
              path: '',
              redirect: (to) => ({ path: ACCOUNT_ROUTES.security, query: to.query }),
            },
            {
              path: 'security',
              name: 'account-security',
              component: () => import('@/views/account/AccountSecurityView.vue'),
              meta: { title: 'Security', page: 'account' },
            },
            {
              path: 'applications',
              name: 'account-applications',
              component: () => import('@/views/account/AccountApplicationsView.vue'),
              meta: { title: 'Applications and scopes', page: 'account' },
            },
          ],
          // Linking needs a real API session (cookie); without one, go sign in.
          beforeEnter: async (to) => {
            try {
              await api.account.me()
              return true
            } catch (error) {
              // Let the page show "API unreachable" and other errors itself.
              if (!(error instanceof ApiError) || error.status !== 401) return true
              return { path: ROUTES.signin, query: to.query }
            }
          },
        },
        {
          path: ROUTES.logs,
          name: 'logs',
          component: () => import('@/views/logs/LogsView.vue'),
          meta: { title: 'Logs', page: 'logs' },
        },
        {
          path: `${ROUTES.logs}/:id`,
          name: 'log-detail',
          component: () => import('@/views/logs/LogDetailView.vue'),
          meta: { title: 'Log details' },
        },
        {
          path: ROUTES.scopes,
          name: 'scopes',
          component: () => import('@/views/scope/ScopesView.vue'),
          meta: { title: 'Scopes', page: 'scopes' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: ROUTES.signin },
  ],
})

// router.beforeEach((to) => resolveAuthRoute(to.path))

router.afterEach((to) => {
  const title = to.meta.title
  document.title = title ? `${title} · AccessFlow` : 'AccessFlow'
})

export default router
