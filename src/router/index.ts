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
    { path: '/:pathMatch(.*)*', redirect: ROUTES.signin },
    {
      path: ROUTES.users,
      name: 'user',
      component: () => import('@/views/UserView.vue'),
      meta: { title: 'Users' },
    },
  ],
})

// router.beforeEach((to) => resolveAuthRoute(to.path))

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} · AccessFlow` : 'AccessFlow'
})

export default router
