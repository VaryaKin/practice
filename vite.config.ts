import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Все запросы, начинающиеся с /api, будут перенаправляться на бэкенд
      '/api': {
        target: 'http://136.234.178.191',
        changeOrigin: true,
        secure: false,
        // Переписываем путь: убираем /api, если бэкенд его не ждет
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})