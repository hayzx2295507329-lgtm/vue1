import { ref } from 'vue';
import { useAuth } from './useAuth';

export function useBookApi() {
  const { getAuthHeader } = useAuth();
  const books = ref([]);
  const book = ref(null);
  const pagination = ref({});
  const loading = ref(false);
  const error = ref(null);

  // 通用的 API 请求方法
  const apiRequest = async (url, options = {}) => {
    const authHeader = getAuthHeader();
    const headers = {
      'Content-Type': 'application/json',
      ...authHeader,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        // Token 过期或无效
        const { logout } = useAuth();
        logout();
        throw new Error('Authentication failed. Please login again.');
      }

      if (response.status === 403) {
        throw new Error('Permission denied. Admin access required.');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      console.error('API request error:', err);
      throw err;
    }
  };

  // 1. 获取所有图书（支持筛选、排序、分页）
  const fetchBooks = async (params = {}) => {
    loading.value = true;
    error.value = null;
    try {
      const queryString = new URLSearchParams(params).toString();
      const data = await apiRequest(`/api/books?${queryString}`);
      books.value = data.books;
      pagination.value = data.pagination;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 2. 获取单本图书详情
  const fetchBookById = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiRequest(`/api/books/${id}`);
      book.value = data;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 3. 添加新图书
  const createBook = async (bookData) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest('/api/books', {
        method: 'POST',
        body: JSON.stringify(bookData)
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 4. 更新图书
  const updateBook = async (id, bookData) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest(`/api/books/${id}`, {
        method: 'PUT',
        body: JSON.stringify(bookData)
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 5. 删除图书
  const deleteBook = async (id) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest(`/api/books/${id}`, {
        method: 'DELETE'
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 6. 借阅图书
  const borrowBook = async (id, returnDate) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest(`/api/books/${id}/borrow`, {
        method: 'POST',
        body: JSON.stringify({ returnDate })
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 7. 归还图书
  const returnBook = async (id, comments) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest(`/api/books/${id}/return`, {
        method: 'POST',
        body: JSON.stringify({ comments })
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 8. 获取借阅历史（管理员）
  const fetchBorrowHistory = async (id, page = 1, limit = 10) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiRequest(`/api/books/${id}/borrow-history?page=${page}&limit=${limit}`);
      return data;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 9. 更新图书高亮状态
  const updateBookHighlight = async (id, isHighlighted) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiRequest(`/api/books/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isHighlighted })
      });
      return response;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    books,
    book,
    pagination,
    loading,
    error,
    fetchBooks,
    fetchBookById,
    createBook,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
    fetchBorrowHistory,
    updateBookHighlight
  };
}