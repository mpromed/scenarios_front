import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5175,
    // Локальная проверка ЦПРИН на tech2: бэкенд отклоняет запросы с Origin=localhost
    // (отдаёт 404 «host not found»), поэтому проксируем /api-tech2 через сам dev-сервер —
    // до tech2 запрос уходит уже без браузерного Origin. Влияет только на `npm run dev`.
    proxy: {
      '/api-tech2': {
        target: 'https://tech2.med-game.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-tech2/, '/api/v1'),
      },
      '/api-dev2': {
        target: 'https://dev2.med-game.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-dev2/, '/api/v1'),
      },
    },
  },
  base: ''
  // base: '/ozon-front/'
  // base: '/ozon-front-395/'
  // base: '/ozon-front-397/'
  // base: '/ozon-front-399/'
  // base: '/ozon-front-398/'
  // base: '/ozon-front-401/'
  // base: '/ozon-front-403/'
  // base: '/ozon-front-404/'
  // base: '/newfrontprod/'
})
