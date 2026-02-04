<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>Edit User</h2>
      <router-link to="/admin/users" class="btn btn-outline-secondary">
        Back to Users
      </router-link>
    </div>

    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-body" v-if="user">
            <form @submit.prevent="handleSubmit">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="email" class="form-label">Email *</label>
                  <input
                    type="email"
                    class="form-control"
                    id="email"
                    v-model="form.email"
                    required
                  >
                </div>

                <div class="col-md-6 mb-3">
                  <label for="role" class="form-label">Role *</label>
                  <select class="form-select" id="role" v-model="form.role" required>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="firstName" class="form-label">First Name</label>
                  <input
                    type="text"
                    class="form-control"
                    id="firstName"
                    v-model="form.firstName"
                  >
                </div>

                <div class="col-md-6 mb-3">
                  <label for="lastName" class="form-label">Last Name</label>
                  <input
                    type="text"
                    class="form-control"
                    id="lastName"
                    v-model="form.lastName"
                  >
                </div>
              </div>

              <div class="mb-3">
                <label for="password" class="form-label">New Password (optional)</label>
                <input
                  type="password"
                  class="form-control"
                  id="password"
                  v-model="form.password"
                  placeholder="Leave blank to keep current password"
                >
                <div class="form-text">
                  Only enter if you want to change the password.
                </div>
              </div>

              <div class="d-flex justify-content-between">
                <div class="d-flex gap-2">
                  <button type="submit" class="btn btn-primary" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    Update User
                  </button>
                  <router-link to="/admin/users" class="btn btn-secondary">
                    Cancel
                  </router-link>
                </div>

                <button
                  type="button"
                  class="btn btn-danger"
                  @click="handleDelete"
                  :disabled="loading"
                >
                  Delete User
                </button>
              </div>

              <div v-if="error" class="alert alert-danger mt-3">
                {{ error }}
              </div>
            </form>
          </div>

          <div v-else-if="loading" class="card-body text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>

          <div v-else class="card-body text-center py-4">
            <p class="text-muted">User not found.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserApi } from '../composables/useUserApi';

const route = useRoute();
const router = useRouter();
const { user, fetchUserById, updateUser, deleteUser, loading, error } = useUserApi();

const form = ref({
  email: '',
  firstName: '',
  lastName: '',
  role: 'user',
  password: ''
});

// 加载用户数据
onMounted(async () => {
  await fetchUserById(route.params.id);
  if (user.value) {
    form.value = {
      email: user.value.email,
      firstName: user.value.firstName || '',
      lastName: user.value.lastName || '',
      role: user.value.role,
      password: ''
    };
  }
});

// 更新用户
const handleSubmit = async () => {
  try {
    // 移除空密码字段
    const updateData = { ...form.value };
    if (!updateData.password) {
      delete updateData.password;
    }

    await updateUser(route.params.id, updateData);
    alert('User updated successfully!');
    router.push('/admin/users');
  } catch (err) {
    console.error('Update user error:', err);
  }
};

// 删除用户
const handleDelete = async () => {
  if (!confirm(`Are you sure you want to delete user: ${user.value.email}?`)) {
    return;
  }

  try {
    await deleteUser(route.params.id);
    alert('User deleted successfully!');
    router.push('/admin/users');
  } catch (err) {
    alert('Failed to delete user: ' + err.message);
  }
};

// 监听用户数据变化
watch(user, (newUser) => {
  if (newUser) {
    form.value = {
      email: newUser.email,
      firstName: newUser.firstName || '',
      lastName: newUser.lastName || '',
      role: newUser.role,
      password: ''
    };
  }
});
</script>