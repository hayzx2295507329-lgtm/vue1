import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

// 从 localStorage 初始化状态
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));
const token = ref(localStorage.getItem('token') || '');

export function useAuth() {
  const router = useRouter();

  // 计算属性
  const isAuthenticated = computed(() => !!token.value);
  const isAdmin = computed(() => user.value?.role === 'admin');
  const currentUser = computed(() => user.value);

  // 登录方法
  const login = async (email, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await response.json();
      
      // 更新状态
      user.value = data.user;
      token.value = data.token;

      // 保存到 localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);

      return data;
    } catch (error) {
      throw error;
    }
  };

  // 登出方法
  const logout = () => {
    user.value = null;
    token.value = '';
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    router.push('/login');
  };

  // 获取认证头
  const getAuthHeader = () => {
    return token.value ? { 'Authorization': `Bearer ${token.value}` } : {};
  };

  return {
    user: currentUser,
    token: computed(() => token.value),
    isAuthenticated,
    isAdmin,
    login,
    logout,
    getAuthHeader,
  };
}