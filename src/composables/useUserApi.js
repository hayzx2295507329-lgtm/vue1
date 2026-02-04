import { ref } from 'vue';
import { useAuth } from './useAuth';

export function useUserApi() {
  const { getAuthHeader } = useAuth();
  const users = ref([]);
  const user = ref(null);
  const pagination = ref({});
  const loading = ref(false);
  const error = ref(null);

  // 通用的 API 请求方法
  const apiRequest = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        const { useAuth } = await import('./useAuth');
        const { logout } = useAuth();
        logout();
        throw new Error('Authentication failed. Please login again.');
      }

      if (response.status === 403) {
        throw new Error('Permission denied');
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Request failed');
      }

      return await response.json();
    } catch (err) {
      throw err;
    }
  };

  // 获取所有用户
  const fetchUsers = async (params = {}) => {
    loading.value = true;
    error.value = null;
    try {
      const queryString = new URLSearchParams(params).toString();
      const data = await apiRequest(`/api/users?${queryString}`);
      users.value = data.users;
      pagination.value = data.pagination;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  // 获取单个用户
  const fetchUserById = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiRequest(`/api/users/${id}`);
      user.value = data;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  // 创建用户
  const createUser = async (userData) => {
    loading.value = true;
    error.value = null;
    try {
      await apiRequest('/api/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
    } catch (err) {
      error.value = err.message;
      throw error.value;
    } finally {
      loading.value = false;
    }
  };

  // 更新用户
  const updateUser = async (id, userData) => {
    loading.value = true;
    error.value = null;
    try {
      await apiRequest(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData)
      });
    } catch (err) {
      error.value = err.message;
      throw error.value;
    } finally {
      loading.value = false;
    }
  };

  // 删除用户
  const deleteUser = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      await apiRequest(`/api/users/${id}`, {
        method: 'DELETE'
      });
    } catch (err) {
      error.value = err.message;
      throw error.value;
    } finally {
      loading.value = false;
    }
  };

  return {
    users,
    user,
    pagination,
    loading,
    error,
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser
  };
}