import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  },
  // 添加优化依赖配置
  optimizeDeps: {
    include: [
      'vue',
      'vue-router',
      '@oruga-ui/oruga-next',
      '@oruga-ui/theme-bootstrap'
    ]
  },
  // 确保正确处理 CommonJS 包
  build: {
    commonjsOptions: {
      include: [/node_modules/]
    }
  }
});