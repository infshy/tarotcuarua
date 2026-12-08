import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  // Khi chạy trên máy: request /api được chuyển sang backend Spring Boot (cổng 8080)
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
