<template>
  <div class="container mt-4">
    <button class="btn btn-secondary mb-3" @click="router.push('/books')">
      ← Back to Books List
    </button>

    <div v-if="book" class="card">
      <div class="card-body">
        <div class="row">
          <!-- 图书封面 -->
          <div class="col-md-4">
            <img :src="book.coverImage" class="img-fluid rounded" :alt="book.title">
          </div>

          <!-- 图书详情 -->
          <div class="col-md-8">
            <h1>{{ book.title }}</h1>
            <p class="text-muted fs-5">by {{ book.author }}</p>

            <div class="mb-4">
              <p>{{ book.description }}</p>
            </div>

            <div class="row mb-4">
              <div class="col-md-6">
                <ul class="list-group">
                  <li class="list-group-item">
                    <strong>ISBN:</strong> {{ book.isbn }}
                  </li>
                  <li class="list-group-item">
                    <strong>Publisher:</strong> {{ book.publisher }}
                  </li>
                  <li class="list-group-item">
                    <strong>Year:</strong> {{ book.year }}
                  </li>
                </ul>
              </div>
              <div class="col-md-6">
                <ul class="list-group">
                  <li class="list-group-item">
                    <strong>Category:</strong> {{ book.category }}
                  </li>
                  <li class="list-group-item">
                    <strong>Location:</strong> {{ book.location }}
                  </li>
                  <li class="list-group-item">
                    <strong>Featured:</strong> 
                    <span :class="book.isHighlighted ? 'text-success' : 'text-muted'">
                      {{ book.isHighlighted ? 'Yes' : 'No' }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- 借阅/归还按钮 -->
            <div class="mb-4" v-if="!isAdmin">
              <button
                v-if="!isBookBorrowed"
                @click="handleBorrow"
                class="btn btn-success"
                :disabled="borrowLoading"
              >
                <span v-if="borrowLoading" class="spinner-border spinner-border-sm me-2"></span>
                Borrow Book
              </button>
              <button
                v-else
                @click="handleReturn"
                class="btn btn-warning"
                :disabled="returnLoading"
              >
                <span v-if="returnLoading" class="spinner-border spinner-border-sm me-2"></span>
                Return Book
              </button>
            </div>

            <!-- 管理员操作按钮 -->
            <div class="mb-4" v-if="isAdmin">
              <router-link
                :to="`/book/edit/${book._id}`"
                class="btn btn-primary me-2"
              >
                Edit Book
              </router-link>
              <button
                @click="handleDelete"
                class="btn btn-danger"
                :disabled="deleteLoading"
              >
                <span v-if="deleteLoading" class="spinner-border spinner-border-sm me-2"></span>
                Delete Book
              </button>
            </div>

            <!-- 高亮状态切换（管理员） -->
            <div class="form-check mb-3" v-if="isAdmin">
              <input
                type="checkbox"
                id="isHighlighted"
                v-model="book.isHighlighted"
                @change="updateHighlightStatus"
                class="form-check-input"
              >
              <label class="form-check-label" for="isHighlighted">
                Highlight this book (show in homepage carousel)
              </label>
            </div>
          </div>
        </div>

        <!-- 借阅历史表格（管理员） -->
        <div v-if="isAdmin" class="mt-5">
          <h3>Borrowing History</h3>
          <div class="card">
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Borrow Date</th>
                      <th>Due Date</th>
                      <th>Return Date</th>
                      <th>Status</th>
                      <th>Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="record in borrowHistory" :key="record._id">
                      <td>{{ record.userId?.email || 'Unknown User' }}</td>
                      <td>{{ formatDate(record.borrowDate) }}</td>
                      <td>{{ formatDate(record.dueDate) }}</td>
                      <td>{{ record.returnDate ? formatDate(record.returnDate) : 'Not returned' }}</td>
                      <td>
                        <span :class="{
                          'badge bg-success': record.status === 'returned',
                          'badge bg-warning': record.status === 'active'
                        }">
                          {{ record.status }}
                        </span>
                      </td>
                      <td>{{ record.comments || '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- 分页 -->
              <div class="d-flex justify-content-between align-items-center mt-4">
                <div class="text-muted">
                  Showing {{ (currentPage - 1) * 10 + 1 }} to 
                  {{ Math.min(currentPage * 10, borrowHistoryTotal) }} of 
                  {{ borrowHistoryTotal }} entries
                </div>
                <nav>
                  <ul class="pagination mb-0">
                    <li class="page-item" :class="{ disabled: currentPage === 1 }">
                      <button class="page-link" @click="changePage(currentPage - 1)">Previous</button>
                    </li>
                    
                    <li v-for="page in Math.ceil(borrowHistoryTotal / 10)" :key="page" 
                        class="page-item" :class="{ active: currentPage === page }">
                      <button class="page-link" @click="changePage(page)">{{ page }}</button>
                    </li>
                    
                    <li class="page-item" :class="{ disabled: currentPage === Math.ceil(borrowHistoryTotal / 10) }">
                      <button class="page-link" @click="changePage(currentPage + 1)">Next</button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else class="text-center py-4">
      <p class="text-muted">Book not found.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useBookApi } from '../composables/useBookApi';
import { useAuth } from '../composables/useAuth';

const route = useRoute();
const router = useRouter();
const { book, fetchBookById, deleteBook, borrowBook, returnBook, fetchBorrowHistory, loading } = useBookApi();
const { isAdmin } = useAuth();

const borrowHistory = ref([]);
const borrowHistoryTotal = ref(0);
const currentPage = ref(1);
const borrowLoading = ref(false);
const returnLoading = ref(false);
const deleteLoading = ref(false);

// 检查当前用户是否借阅了这本书
const isBookBorrowed = ref(false);

// 加载图书详情和借阅历史
onMounted(async () => {
  await fetchBookById(route.params.id);
  if (isAdmin.value) {
    await loadBorrowHistory();
  }
});

// 加载借阅历史
const loadBorrowHistory = async () => {
  try {
    const data = await fetchBorrowHistory(route.params.id, currentPage.value, 10);
    borrowHistory.value = data.borrowRecords;
    borrowHistoryTotal.value = data.pagination.total;
  } catch (error) {
    console.error('Failed to load borrow history:', error);
  }
};

// 分页变化
const changePage = (page) => {
  if (page < 1 || page > Math.ceil(borrowHistoryTotal.value / 10)) return;
  currentPage.value = page;
  loadBorrowHistory();
};

// 借阅图书
const handleBorrow = async () => {
  borrowLoading.value = true;
  try {
    await borrowBook(route.params.id);
    alert('Book borrowed successfully!');
    isBookBorrowed.value = true;
  } catch (error) {
    alert('Failed to borrow book: ' + error.message);
  } finally {
    borrowLoading.value = false;
  }
};

// 归还图书
const handleReturn = async () => {
  returnLoading.value = true;
  try {
    await returnBook(route.params.id);
    alert('Book returned successfully!');
    isBookBorrowed.value = false;
  } catch (error) {
    alert('Failed to return book: ' + error.message);
  } finally {
    returnLoading.value = false;
  }
};

// 删除图书
const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this book?')) {
    return;
  }

  deleteLoading.value = true;
  try {
    await deleteBook(route.params.id);
    alert('Book deleted successfully!');
    router.push('/books');
  } catch (error) {
    alert('Failed to delete book: ' + error.message);
  } finally {
    deleteLoading.value = false;
  }
};

// 更新高亮状态
const updateHighlightStatus = async () => {
  try {
    await fetch(`/api/books/${route.params.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        isHighlighted: book.value.isHighlighted
      })
    });

    alert('Highlight status updated successfully!');
  } catch (error) {
    alert('Failed to update highlight status: ' + error.message);
    // 回滚状态
    book.value.isHighlighted = !book.value.isHighlighted;
  }
};

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};
</script>