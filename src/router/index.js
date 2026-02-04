import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../composables/useAuth';

// 路由列表
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false, requiresGuest: true }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/books',
    name: 'Books',
    component: () => import('../views/BooksList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/Search.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/book/detail/:id',
    name: 'BookDetail',
    component: () => import('../views/BookDetail.vue'),
    meta: { requiresAuth: true },
    props: true
  },
  {
    path: '/book/add',
    name: 'AddBook',
    component: () => import('../views/AddBook.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/book/edit/:id',
    name: 'EditBook',
    component: () => import('../views/EditBook.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    props: true
  },
  {
    path: '/admin/users',
    name: 'UserManagement',
    component: () => import('../views/UserManagement.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/users/create',
    name: 'CreateUser',
    component: () => import('../views/CreateUser.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/users/edit/:id',
    name: 'EditUser',
    component: () => import('../views/EditUser.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    props: true
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const { isAuthenticated, isAdmin } = useAuth();

  // 检查是否需要认证
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    next('/login');
    return;
  }

  // 检查是否需要访客状态（已登录用户不能访问登录页）
  if (to.meta.requiresGuest && isAuthenticated.value) {
    next('/');
    return;
  }

  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !isAdmin.value) {
    alert('Access denied. Admin privileges required.');
    next('/');
    return;
  }

  next();
});

export default router;