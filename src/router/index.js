import { createRouter, createWebHistory, createWebHashHistory  } from 'vue-router'
import MainGame from '@/components/MainGame.vue'

const router = createRouter({
  // history: createWebHistory(import.meta.env.BASE_URL),
  // history: createWebHashHistory(import.meta.env.BASE_URL),
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '',
      name: 'game',
      component: MainGame
    },
    {
      path: '/game/:id?',
      name: 'game-by-id',
      component: MainGame
    }
    // {
    //   path: '/about',
    //   name: 'about',
    //   // route level code-splitting
    //   // this generates a separate chunk (About.[hash].js) for this route
    //   // which is lazy-loaded when the route is visited.
    //   component: () => import('../views/AboutView.vue')
    // }
  ]
})
export default router
