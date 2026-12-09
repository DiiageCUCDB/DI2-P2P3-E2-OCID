import { createRouter, createWebHistory } from 'vue-router'
import type { Page } from '@/types'
import { ROUTES } from '@/types/routes'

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
      component: () => import('@/views/test.vue'),
      meta: { title: 'Sign in' },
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
