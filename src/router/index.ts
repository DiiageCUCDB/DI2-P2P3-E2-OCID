import { createRouter, createWebHistory } from 'vue-router'
import { ROUTES } from '@/types/routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.signin,
      name: 'signin',
      component: () => import('@/views/test.vue'),
      meta: { title: 'Sign in' },
    },
    {
      path: ROUTES.logs,
      name: 'logs',
      component: () => import('@/views/LogsView.vue'),
      meta: { title: 'Logs' },
    },
    {
      path: `${ROUTES.logs}/:id`,
      name: 'log-detail',
      component: () => import('@/views/LogDetailView.vue'),
      meta: { title: 'Log details' },
    },
    { path: '/:pathMatch(.*)*', redirect: ROUTES.signin },
  ],
})

// router.beforeEach((to) => resolveAuthRoute(to.path))

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} · AccessFlow` : 'AccessFlow'
})

export default router
