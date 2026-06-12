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
