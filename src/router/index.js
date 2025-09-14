import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { storage } from '@/store/store'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../components/Login.vue'),
    },
    {
      path: '/index',
      name: 'AppIndex',
      component: () => import('../components/home/Appindex.vue'),
      meta: {
        requireAuth: true
      },
    }
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  if (to.meta.requireAuth) {
    try {
        var saved_username = storage.get('username')
    } catch (error) {
        console.log(error)
    }
    if (saved_username != 'username') {
      next()
    } else {
      next({ path: 'login', query: { redirect: to.fullPath } })
    }
  } else {
    next()
  }
})

export default router
