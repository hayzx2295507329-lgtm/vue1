<template>
  <div class="container mt-4">
    <!-- 高亮图书轮播 -->
    <section class="mb-5" v-if="highlightedBooks.length > 0">
      <h2 class="mb-4">Featured Books</h2>
      <div id="highlightCarousel" class="carousel slide" data-bs-ride="carousel">
        <div class="carousel-inner">
          <div
            v-for="(book, idx) in highlightedBooks"
            :key="book._id"
            class="carousel-item"
            :class="{ 'active': idx === 0 }"
          >
            <div class="row align-items-center p-4 bg-light rounded">
              <div class="col-md-4 text-center">
                <img :src="book.coverImage" class="img-fluid rounded shadow" :alt="book.title" style="max-height: 300px;">
              </div>
              <div class="col-md-8">
                <h3>{{ book.title }}</h3>
                <p class="text-muted fs-5">By {{ book.author }}</p>
                <p>{{ book.description ? book.description.substring(0, 200) + '...' : 'No description available' }}</p>
                <router-link :to="`/book/detail/${book._id}`" class="btn btn-primary">View Details</router-link>
              </div>
            </div>
          </div>
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#highlightCarousel" data-bs-slide="prev">
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#highlightCarousel" data-bs-slide="next">
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>
      </div>
    </section>

    <!-- 最新图书 -->
    <section class="mb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Latest Added Books</h2>
        <router-link to="/books" class="btn btn-outline-primary">View All</router-link>
      </div>
      <div class="row">
        <div
          v-for="book in latestBooks"
          :key="book._id"
          class="col-md-4 mb-4"
        >
          <div class="card h-100 book-card">
            <img :src="book.coverImage" class="card-img-top" :alt="book.title" style="height: 200px; object-fit: cover;">
            <div class="card-body">
              <h5 class="card-title">{{ book.title }}</h5>
              <p class="card-text"><strong>Author:</strong> {{ book.author }}</p>
              <p class="card-text"><strong>Category:</strong> {{ book.category }}</p>
            </div>
            <div class="card-footer">
              <router-link :to="`/book/detail/${book._id}`" class="btn btn-primary btn-sm">View Details</router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门图书 -->
    <section class="mb-5" v-if="trendingBooks.length > 0">
      <h2 class="mb-4">Trending Books</h2>
      <div class="row">
        <div
          v-for="book in trendingBooks"
          :key="book._id"
          class="col-md-2 mb-3"
        >
          <div class="card h-100">
            <img :src="book.coverImage" class="card-img-top" :alt="book.title" style="height: 150px; object-fit: cover;">
            <div class="card-body p-2">
              <h6 class="card-title">{{ book.title.substring(0, 20) }}{{ book.title.length > 20 ? '...' : '' }}</h6>
              <p class="card-text small">{{ book.author.substring(0, 15) }}{{ book.author.length > 15 ? '...' : '' }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 空状态 -->
    <div v-if="!loading && highlightedBooks.length === 0 && latestBooks.length === 0" class="text-center py-5">
      <p class="text-muted">No books available in the library.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBookApi } from '../composables/useBookApi';

const highlightedBooks = ref([]);
const latestBooks = ref([]);
const trendingBooks = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    // 创建多个独立的 API 实例来避免状态冲突
    const highlightedApi = useBookApi();
    const latestApi = useBookApi();
    const trendingApi = useBookApi();

    // 获取高亮图书
    await highlightedApi.fetchBooks({ isHighlighted: true, limit: 5 });
    highlightedBooks.value = highlightedApi.books.value;

    // 获取最新图书
    await latestApi.fetchBooks({ sortBy: '_id', sortOrder: 'desc', limit: 6 });
    latestBooks.value = latestApi.books.value;

    // 获取热门图书
    await trendingApi.fetchBooks({ limit: 6 });
    trendingBooks.value = trendingApi.books.value;

  } catch (error) {
    console.error('Failed to load home page data:', error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.book-card {
  transition: transform 0.3s, box-shadow 0.3s;
}

.book-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.carousel-item {
  min-height: 350px;
}
</style>