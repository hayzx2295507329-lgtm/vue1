<template>
  <div class="container mt-4">
    <h2>Edit Book</h2>
    <form @submit.prevent="handleUpdate" class="mb-4">
      <div class="row">
        <div class="col-md-6 mb-3">
          <label for="title" class="form-label">Title <span class="text-danger">*</span></label>
          <input
            type="text"
            id="title"
            v-model="bookData.title"
            class="form-control"
            required
          >
        </div>
        <div class="col-md-6 mb-3">
          <label for="author" class="form-label">Author <span class="text-danger">*</span></label>
          <input
            type="text"
            id="author"
            v-model="bookData.author"
            class="form-control"
            required
          >
        </div>
      </div>
      <div class="row">
        <div class="col-md-6 mb-3">
          <label for="isbn" class="form-label">ISBN <span class="text-danger">*</span></label>
          <input
            type="text"
            id="isbn"
            v-model="bookData.isbn"
            class="form-control"
            required
          >
        </div>
        <div class="col-md-6 mb-3">
          <label for="publisher" class="form-label">Publisher <span class="text-danger">*</span></label>
          <input
            type="text"
            id="publisher"
            v-model="bookData.publisher"
            class="form-control"
            required
          >
        </div>
      </div>
      <div class="row">
        <div class="col-md-6 mb-3">
          <label for="year" class="form-label">Year <span class="text-danger">*</span></label>
          <input
            type="number"
            id="year"
            v-model="bookData.year"
            class="form-control"
            required
          >
        </div>
        <div class="col-md-6 mb-3">
          <label for="coverImage" class="form-label">Cover Image URL <span class="text-danger">*</span></label>
          <input
            type="url"
            id="coverImage"
            v-model="bookData.coverImage"
            class="form-control"
            required
          >
        </div>
      </div>
      <div class="row">
        <div class="col-md-6 mb-3">
          <label for="category" class="form-label">Category <span class="text-danger">*</span></label>
          <select id="category" v-model="bookData.category" class="form-control" required>
            <option value="Science">Science</option>
            <option value="Technology">Technology</option>
            <option value="Engineering">Engineering</option>
            <option value="Mathematics">Mathematics</option>
            <!-- 补充其他分类 -->
          </select>
        </div>
        <div class="col-md-6 mb-3">
          <label for="location" class="form-label">Location <span class="text-danger">*</span></label>
          <select id="location" v-model="bookData.location" class="form-control" required>
            <option value="Shelf A1">Shelf A1</option>
            <option value="Shelf A2">Shelf A2</option>
            <!-- 补充其他位置 -->
          </select>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12 mb-3">
          <label for="description" class="form-label">Description <span class="text-danger">*</span></label>
          <textarea
            id="description"
            v-model="bookData.description"
            class="form-control"
            rows="5"
            required
          ></textarea>
        </div>
      </div>
      <div class="form-check mb-3">
        <input
          type="checkbox"
          id="isHighlighted"
          v-model="bookData.isHighlighted"
          class="form-check-input"
        >
        <label for="isHighlighted" class="form-check-label">Highlight this book</label>
      </div>
      <button type="submit" class="btn btn-primary me-2">Update</button>
      <button
        type="button"
        class="btn btn-danger"
        @click="handleDelete"
        :disabled="loading"
      >
        Delete
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useBookApi } from '../composables/useBookApi';

const route = useRoute();
const router = useRouter();
const { book, fetchBookById, updateBook, deleteBook, loading, error } = useBookApi();
const bookData = ref({
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  year: '',
  coverImage: '',
  category: 'Science',
  location: 'Shelf A1',
  description: '',
  isHighlighted: false
});

onMounted(() => {
  fetchBookById(route.params.id).then(() => {
    bookData.value = { ...book.value };
  });
});

const handleUpdate = async () => {
  try {
    await updateBook(route.params.id, bookData.value);
    alert('Book updated successfully!');
    router.push('/books');
  } catch (err) {
    alert(err);
  }
};

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this book?')) {
    try {
      await deleteBook(route.params.id);
      alert('Book deleted successfully!');
      router.push('/books');
    } catch (err) {
      alert(err);
    }
  }
};

// 处理错误提示
watch(error, (err) => {
  if (err) {
    alert(err);
  }
});
</script>
