import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { storage } from '@/store/store'
import Library from '../components/library/LibraryIndex.vue'
import AddBooks from '../components/library/AddBooks.vue'
import NotebookIndex from '../components/notebook/NotebookIndex.vue'
import AdminCenter from '../components/admin/AdminCenter.vue'
import AdminMenu from '../components/admin/AdminMenu.vue'
import AdminIndex from '../components/admin/AdminIndex.vue'
import AdminDashboard from '../components/admin/AdminDashboard.vue'
import UserProfile from '../components/admin/UserProfile.vue'
import RoleEdit from '../components/admin/RoleEdit.vue'
import Home from '../components/Home.vue'
import Appindex from '../components/home/Appindex.vue'
import BookManagement from '@/content/BookManagement.vue'
import ArticleManagement from '../components/admin/ArticleManagement.vue'
import NotFound from '@/components/NotFound.vue'
import service from '@/utils/request'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      redirect: '/index',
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
      path: '/home',
      name: 'Home',
      component: Home,
      // home页面并不需要被访问
      redirect: '/index',
      children: [
        {
          path: '/index',
          name: 'AppIndex',
          component: Appindex,
          meta: {
            requireAuth: false
          }
        }
      ]
    },
    {
      path: '/library',
      name: 'Library',
      component: Library,
      meta: {
        requireAuth: false
      }
    },
    {
      path: '/library/addbooks',
      name: 'LibraryAddBooks',
      component: AddBooks,
      meta: {
        requireAuth: false
      }
    },
    {
      path: '/notebook',
      name: 'Notebook',
      component: NotebookIndex,
      meta: {
        requireAuth: false
      }
    },
    {
      path: '/admin',
      name: 'AdminMenu',
      component: AdminMenu,
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'AdminDashboard',
          component: AdminDashboard,
          meta: {
            requireAuth: true
          }
        },
        {
          path: 'user/profile',
          name: 'UserProfile',
          component: UserProfile,
          meta: {
            requireAuth: true
          }
        },
        {
          path: 'user/role',
          name: 'UserRoleEdit',
          component: RoleEdit,
          meat: {
            requireAuth: true
          }
        },
        {
          path: 'content/book',
          name: 'BookManagement',
          component: BookManagement,
          meta: {
            requireAuth: true
          }
        },
        {
          path: 'content/article',
          name: 'ArticleManagement',
          component: ArticleManagement,
          meta: {
            requireAuth: true
          }
        },
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../components/Login.vue'),
    },
    {
      path: '/notfound',
      name: 'NotFound',
      component: NotFound,
    },
    {
      path: '/:catchAll(.*)',
      redirect: '/notfound',
    },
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
      service.get('/authentication').then(resp => {
          if (resp) next()
        })
    } else {
      next({ path: 'login', query: { redirect: to.fullPath } })
    }
  } else {
    next()
  }
})

export default router
