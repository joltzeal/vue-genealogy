import { createRouter, createWebHistory } from 'vue-router';
import Genealogy from '../components/Genealogy.vue';
import Login from '../components/Login.vue';
import Admin from '../components/Admin.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Genealogy,
    },
    {
      path: '/login',
      name: 'Login',
      component: Login,
    },
    {
      path: '/admin',
      name: 'Admin',
      component: Admin,
      beforeEnter: (to, from, next) => {
        const token = localStorage.getItem('authToken');
        if (!token) {
          next('/login');
        } else {
          next();
        }
      },
    },
  ],
});

export default router;
