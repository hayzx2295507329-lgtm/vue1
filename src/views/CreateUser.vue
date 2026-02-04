<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>Create User</h2>
      <router-link to="/admin/users" class="btn btn-outline-secondary">
        Back to Users
      </router-link>
    </div>

    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-body">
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
                    placeholder="user@example.com"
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
                    placeholder="First name"
                  >
                </div>

                <div class="col-md-6 mb-3">
                  <label for="lastName" class="form-label">Last Name</label>
                  <input
                    type="text"
                    class="form-control"
                    id="lastName"
                    v-model="form.lastName"
                    placeholder="Last name"
                  >
                </div>
              </div>

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="password" class="form-label">Password *</label>
                  <input
                    type="password"
                    class="form-control"
                    id="password"
                    v-model="form.password"
                    required
                    placeholder="Enter password"
                  >
                  <div class="form-text">
                    Password must be at least 6 characters long.
                  </div>
                </div>

                <div class="col-md-6 mb-3">
                  <label for="confirmPassword" class="form-label">Confirm Password *</label>
                  <input
                    type="password"
                    class="form-control"
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    required
                    placeholder="Confirm password"
                  >
                </div>
              </div>

              <!-- 密码强度指示器 -->
              <div class="mb-3">
                <label class="form-label">Password Strength</label>
                <div class="progress mb-2" style="height: 8px;">
                  <div
                    class="progress-bar"
                    :class="passwordStrengthClass"
                    :style="{ width: passwordStrength + '%' }"
                  ></div>
                </div>
                <small class="form-text text-muted">
                  {{ passwordStrengthText }}
                </small>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary" :disabled="loading">
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  Create User
                </button>
                <router-link to="/admin/users" class="btn btn-secondary">
                  Cancel
                </router-link>
              </div>

              <div v-if="error" class="alert alert-danger mt-3">
                {{ error }}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useUserApi } from '../composables/useUserApi';

const router = useRouter();
const { createUser, loading, error } = useUserApi();

const form = ref({
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  role: 'user'
});

// 密码强度计算
const passwordStrength = computed(() => {
  const password = form.value.password;
  if (!password) return 0;

  let strength = 0;
  
  // 长度检查
  if (password.length >= 6) strength += 25;
  if (password.length >= 8) strength += 25;
  
  // 复杂度检查
  if (/[a-z]/.test(password)) strength += 15;
  if (/[A-Z]/.test(password)) strength += 15;
  if (/[0-9]/.test(password)) strength += 10;
  if (/[^a-zA-Z0-9]/.test(password)) strength += 10;

  return Math.min(strength, 100);
});

const passwordStrengthClass = computed(() => {
  if (passwordStrength.value < 40) return 'bg-danger';
  if (passwordStrength.value < 70) return 'bg-warning';
  return 'bg-success';
});

const passwordStrengthText = computed(() => {
  if (passwordStrength.value < 40) return 'Weak password';
  if (passwordStrength.value < 70) return 'Medium password';
  return 'Strong password';
});

// 表单验证
const validateForm = () => {
  if (form.value.password !== form.value.confirmPassword) {
    throw new Error('Passwords do not match');
  }
  
  if (form.value.password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
};

const handleSubmit = async () => {
  try {
    validateForm();
    
    await createUser(form.value);
    alert('User created successfully!');
    router.push('/admin/users');
  } catch (err) {
    // 错误已经在 composable 中处理
    console.error('Create user error:', err);
  }
};

// 监听密码变化，重置确认密码错误
watch(() => form.value.password, () => {
  if (error.value && error.value.includes('Passwords do not match')) {
    error.value = '';
  }
});
</script>