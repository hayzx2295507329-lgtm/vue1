import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

// 导入 Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';

createApp(App)
  .use(router)
  .mount('#app');