<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>All Books</h2>
      <router-link to="/book/add" class="btn btn-success" v-if="isAdmin">
        Add New Book
      </router-link>
    </div>

    <div v-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <div v-else-if="books.length === 0" class="text-center py-4">
      <p class="text-muted">No books found in library.</p>
    </div>

    <div v-else class="row">
      <div
        v-for="book in books"
        :key="book._id"
        class="col-md-4 mb-4"
      >
        <div class="card h-100">
          <img :src="book.coverImage" class="card-img-top" :alt="book.title" style="height: 300px; object-fit: cover;">
          <div class="card-body">
            <h5 class="card-title">{{ book.title }}</h5>
            <p class="card-text"><strong>Author:</strong> {{ book.author }}</p>
            <p class="card-text"><strong>Category:</strong> {{ book.category }}</p>
          </div>
          <div class="card-footer d-flex justify-content-between">
            <router-link
              :to="{ name: 'BookDetail', params: { id: book._id } }"
              class="btn btn-primary btn-sm"
            >
              Details
            </router-link>
            <button
              v-if="isAdmin"
              @click="handleDelete(book._id, book.title)"
              class="btn btn-danger btn-sm"
              :disabled="deleteLoading"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBookApi } from '../composables/useBookApi';
import { useAuth } from '../composables/useAuth';

const { books, fetchBooks, deleteBook, error, loading } = useBookApi();
const { isAdmin } = useAuth();
const deleteLoading = ref(false);

onMounted(() => {
  fetchBooks();
});

const handleDelete = async (id, title) => {
  if (!confirm(`Are you sure you want to delete "${title}"?`)) {
    return;
  }

  deleteLoading.value = true;
  try {
    await deleteBook(id);
    await fetchBooks(); // 重新加载图书列表
  } catch (err) {
    console.error('Delete failed:', err);
  } finally {
    deleteLoading.value = false;
  }
};
</script>

<style scoped>
.card {
  transition: transform 0.2s;
}

.card:hover {
  transform: translateY(-5px);
}
</style>