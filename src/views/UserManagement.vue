<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>User Management</h2>
      <router-link to="/admin/users/create" class="btn btn-primary">
        Create User
      </router-link>
    </div>

    <!-- 搜索和筛选 -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Search</label>
            <input
              type="text"
              class="form-control"
              v-model="searchParams.keyword"
              placeholder="Search by email, name..."
              @input="handleSearch"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Role</label>
            <select class="form-select" v-model="searchParams.role" @change="handleSearch">
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Sort By</label>
            <select class="form-select" v-model="searchParams.sortBy" @change="handleSearch">
              <option value="createdAt">Created Date</option>
              <option value="email">Email</option>
              <option value="firstName">First Name</option>
              <option value="lastName">Last Name</option>
              <option value="role">Role</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Order</label>
            <select class="form-select" v-model="searchParams.sortOrder" @change="handleSearch">
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- 错误信息 -->
    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- 用户表格 -->
    <div v-else-if="users.length > 0" class="card">
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-striped table-hover">
            <thead>
              <tr>
                <th @click="sortBy('email')" style="cursor: pointer">
                  Email 
                  <span v-if="searchParams.sortBy === 'email'">
                    {{ searchParams.sortOrder === 'asc' ? '↑' : '↓' }}
                  </span>
                </th>
                <th @click="sortBy('firstName')" style="cursor: pointer">
                  First Name
                  <span v-if="searchParams.sortBy === 'firstName'">
                    {{ searchParams.sortOrder === 'asc' ? '↑' : '↓' }}
                  </span>
                </th>
                <th @click="sortBy('lastName')" style="cursor: pointer">
                  Last Name
                  <span v-if="searchParams.sortBy === 'lastName'">
                    {{ searchParams.sortOrder === 'asc' ? '↑' : '↓' }}
                  </span>
                </th>
                <th @click="sortBy('role')" style="cursor: pointer">
                  Role
                  <span v-if="searchParams.sortBy === 'role'">
                    {{ searchParams.sortOrder === 'asc' ? '↑' : '↓' }}
                  </span>
                </th>
                <th @click="sortBy('createdAt')" style="cursor: pointer">
                  Created
                  <span v-if="searchParams.sortBy === 'createdAt'">
                    {{ searchParams.sortOrder === 'asc' ? '↑' : '↓' }}
                  </span>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user._id">
                <td>{{ user.email }}</td>
                <td>{{ user.firstName || '-' }}</td>
                <td>{{ user.lastName || '-' }}</td>
                <td>
                  <span :class="{
                    'badge bg-primary': user.role === 'admin',
                    'badge bg-secondary': user.role === 'user'
                  }">
                    {{ user.role }}
                  </span>
                </td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <router-link
                      :to="`/admin/users/edit/${user._id}`"
                      class="btn btn-outline-primary"
                    >
                      Edit
                    </router-link>
                    <button
                      @click="handleDelete(user._id, user.email)"
                      class="btn btn-outline-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页 -->
        <div class="d-flex justify-content-between align-items-center mt-4">
          <div class="text-muted">
            Showing {{ (searchParams.page - 1) * searchParams.limit + 1 }} to 
            {{ Math.min(searchParams.page * searchParams.limit, pagination.total) }} of 
            {{ pagination.total }} entries
          </div>
          <nav>
            <ul class="pagination mb-0">
              <li class="page-item" :class="{ disabled: searchParams.page === 1 }">
                <button class="page-link" @click="changePage(searchParams.page - 1)">Previous</button>
              </li>
              
              <li v-for="page in pagination.totalPages" :key="page" 
                  class="page-item" :class="{ active: searchParams.page === page }">
                <button class="page-link" @click="changePage(page)">{{ page }}</button>
              </li>
              
              <li class="page-item" :class="{ disabled: searchParams.page === pagination.totalPages }">
                <button class="page-link" @click="changePage(searchParams.page + 1)">Next</button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="text-center py-5">
      <p class="text-muted">No users found.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useUserApi } from '../composables/useUserApi';

const { users, pagination, loading, error, fetchUsers, deleteUser } = useUserApi();

const searchParams = ref({
  keyword: '',
  role: '',
  sortBy: '_id',
  sortOrder: 'desc',
  page: 1,
  limit: 10
});

const currentPage = ref(1);

// 搜索处理（防抖）
let searchTimeout;
const handleSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchParams.value.page = 1;
    currentPage.value = 1;
    loadUsers();
  }, 300);
};

// 排序
const sortBy = (field) => {
  if (searchParams.value.sortBy === field) {
    searchParams.value.sortOrder = searchParams.value.sortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    searchParams.value.sortBy = field;
    searchParams.value.sortOrder = 'asc';
  }
  loadUsers();
};

// 分页变化
const changePage = (page) => {
  if (page < 1 || page > pagination.totalPages) return;
  searchParams.value.page = page;
  loadUsers();
};

// 加载用户
const loadUsers = async () => {
  await fetchUsers(searchParams.value);
};

// 删除用户
const handleDelete = async (userId, userEmail) => {
  if (!confirm(`Are you sure you want to delete user: ${userEmail}?`)) {
    return;
  }

  try {
    await deleteUser(userId);
    await loadUsers(); // 重新加载用户列表
  } catch (err) {
    alert('Failed to delete user: ' + err.message);
  }
};

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

// 监听当前页变化
watch(currentPage, (newPage) => {
  searchParams.value.page = newPage;
  loadUsers();
});

onMounted(() => {
  loadUsers();
});
</script>