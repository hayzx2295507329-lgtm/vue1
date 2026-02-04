<template>
  <div class="container mt-4">
    <h2>Advanced Search</h2>
    <form @submit.prevent="handleSearch" class="row g-3">
      <!-- 1. 关键词输入 -->
      <div class="col-md-4">
        <label for="keyword" class="form-label">Keyword (title, author, ISBN)</label>
        <input
          type="text"
          id="keyword"
          v-model="searchParams.keyword"
          class="form-control"
          placeholder="Enter keyword"
        >
      </div>

      <!-- 2. 分类下拉框（补全所有作业要求类别） -->
      <div class="col-md-4">
        <label for="category" class="form-label">Category</label>
        <select
          id="category"
          v-model="searchParams.category"
          class="form-control"
        >
          <option value="">All Categories</option>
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

      <!-- 3. 馆藏位置下拉框（补全所有作业要求位置） -->
      <div class="col-md-4">
        <label for="location" class="form-label">Location</label>
        <select
          id="location"
          v-model="searchParams.location"
          class="form-control"
        >
          <option value="">All Locations</option>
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

      <!-- 4. 排序方式 -->
      <div class="col-md-4">
        <label for="sortBy" class="form-label">Sort by</label>
        <select
          id="sortBy"
          v-model="searchParams.sortBy"
          class="form-control"
        >
          <option value="createdAt">Date Added</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="year">Year</option>
        </select>
      </div>

      <!-- 5. 排序方向 -->
      <div class="col-md-4">
        <label for="sortOrder" class="form-label">Order</label>
        <select
          id="sortOrder"
          v-model="searchParams.sortOrder"
          class="form-control"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      <!-- 6. 搜索按钮 -->
      <div class="col-md-4 d-flex align-items-end">
        <button type="submit" class="btn btn-primary">Search</button>
      </div>
    </form>

    <!-- 搜索结果展示 -->
    <div class="mt-4" v-if="loading">
      <p>Loading search results...</p>
    </div>
    <div class="mt-4" v-else-if="books.length > 0">
      <h3>Search Results</h3>
      <div class="row row-cols-1 row-cols-md-3 g-4">
        <div v-for="book in books" :key="book._id" class="col">
          <div class="card h-100">
            <img :src="book.coverImage" class="card-img-top" :alt="book.title">
            <div class="card-body">
              <h5 class="card-title">{{ book.title }}</h5>
              <p class="card-text">Author: {{ book.author }}</p>
              <p class="card-text">ISBN: {{ book.isbn }}</p>
              <p class="card-text">Year: {{ book.year }}</p>
              <router-link :to="`/book/detail/${book._id}`" class="btn btn-primary">View Details</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-4" v-else>
      <p>No results found.</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useBookApi } from '../composables/useBookApi';

const { fetchBooks, books, loading, error } = useBookApi();

const searchParams = ref({
  keyword: '',
  category: '',
  location: '',
  sortBy: 'createdAt',
  sortOrder: 'desc'
});

const handleSearch = async () => {
  await fetchBooks(searchParams.value);
  if (error.value) {
    alert(error.value);
  }
};
</script>

<script>
export default {
  name: 'SearchView' // 组件名改为多单词，符合ESLint规范
}
</script>
