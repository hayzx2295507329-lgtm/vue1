<template>
  <div class="container mt-4">
    <h2>Add New Book</h2>
    <form @submit.prevent="handleSubmit" class="mt-4">
      <!-- 1. 书名（必填，确保可输入） -->
      <div class="row mb-3">
        <div class="col-md-6">
          <label for="title" class="form-label">Title <span class="text-danger">*</span></label>
          <input
            type="text"
            id="title"
            v-model="bookData.title"
            class="form-control"
            required
            placeholder="Enter book title"
          >
        </div>
        <div class="col-md-6">
          <label for="author" class="form-label">Author <span class="text-danger">*</span></label>
          <input
            type="text"
            id="author"
            v-model="bookData.author"
            class="form-control"
            required
            placeholder="Enter author name"
          >
        </div>
      </div>

      <!-- 2. ISBN（必填） -->
      <div class="row mb-3">
        <div class="col-md-6">
          <label for="isbn" class="form-label">ISBN <span class="text-danger">*</span></label>
          <input
            type="text"
            id="isbn"
            v-model="bookData.isbn"
            class="form-control"
            required
            placeholder="Enter ISBN (e.g., 9780134685991)"
          >
        </div>
        <div class="col-md-6">
          <label for="publisher" class="form-label">Publisher <span class="text-danger">*</span></label>
          <input
            type="text"
            id="publisher"
            v-model="bookData.publisher"
            class="form-control"
            required
            placeholder="Enter publisher name"
          >
        </div>
      </div>

      <!-- 3. 出版年份（必填） -->
      <div class="row mb-3">
        <div class="col-md-6">
          <label for="year" class="form-label">Year <span class="text-danger">*</span></label>
          <input
            type="number"
            id="year"
            v-model.number="bookData.year"
            class="form-control"
            required
            placeholder="Enter publication year (e.g., 2023)"
          >
        </div>
        <div class="col-md-6">
          <label for="coverImage" class="form-label">Cover Image URL <span class="text-danger">*</span></label>
          <input
            type="url"
            id="coverImage"
            v-model="bookData.coverImage"
            class="form-control"
            required
            placeholder="Enter cover image URL (e.g., https://via.placeholder.com/300)"
          >
        </div>
      </div>

      <!-- 4. 分类（按作业要求完善所有选项） -->
      <div class="row mb-3">
        <div class="col-md-6">
          <label for="category" class="form-label">Category <span class="text-danger">*</span></label>
          <select
            id="category"
            v-model="bookData.category"
            class="form-control"
            required
          >
            <option value="">Select Category</option>
            <option value="Science">Science</option>
            <option value="Technology">Technology</option>
            <option value="Engineering">Engineering</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Arts">Arts</option>
            <option value="Literature">Literature</option>
            <option value="History">History</option>
            <option value="Geography">Geography</option>
            <option value="Philosophy">Philosophy</option>
            <option value="Psychology">Psychology</option>
            <option value="Sociology">Sociology</option>
            <option value="Economics">Economics</option>
            <option value="Business">Business</option>
            <option value="Law">Law</option>
            <option value="Medicine">Medicine</option>
            <option value="Health">Health</option>
            <option value="Education">Education</option>
            <option value="Politics">Politics</option>
            <option value="Religion">Religion</option>
            <option value="Environment">Environment</option>
          </select>
        </div>
        <!-- 5. 馆藏位置（按作业要求完善所有选项） -->
        <div class="col-md-6">
          <label for="location" class="form-label">Location <span class="text-danger">*</span></label>
          <select
            id="location"
            v-model="bookData.location"
            class="form-control"
            required
          >
            <option value="">Select Location</option>
            <option value="Shelf A1">Shelf A1</option>
            <option value="Shelf A2">Shelf A2</option>
            <option value="Shelf A3">Shelf A3</option>
            <option value="Shelf B1">Shelf B1</option>
            <option value="Shelf B2">Shelf B2</option>
            <option value="Shelf B3">Shelf B3</option>
            <option value="Shelf C1">Shelf C1</option>
            <option value="Shelf C2">Shelf C2</option>
            <option value="Shelf C3">Shelf C3</option>
          </select>
        </div>
      </div>

      <!-- 6. 描述（必填） -->
      <div class="mb-3">
        <label for="description" class="form-label">Description <span class="text-danger">*</span></label>
        <textarea
          id="description"
          v-model="bookData.description"
          class="form-control"
          rows="5"
          required
          placeholder="Enter book description"
        ></textarea>
      </div>

      <!-- 是否高亮（可选） -->
      <div class="form-check mb-3">
        <input
          type="checkbox"
          id="isHighlighted"
          v-model="bookData.isHighlighted"
          class="form-check-input"
        >
        <label class="form-check-label" for="isHighlighted">
          Highlight this book (show in carousel)
        </label>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="loading">
        <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
        Add Book
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useBookApi } from '../composables/useBookApi';

const router = useRouter();
const { createBook, loading } = useBookApi();
const bookData = ref({
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  year: null,
  coverImage: '',
  category: '',
  location: '',
  description: '',
  isHighlighted: false
});

const handleSubmit = async () => {
  try {
    await createBook(bookData.value);
    alert('Book added successfully!');
    router.push('/books');
  } catch (err) {
    alert('Failed to add book: ' + err);
  }
};
</script>

<script>
export default {
  name: 'AddBookView'
}
</script>
