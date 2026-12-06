import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        legacy: fileURLToPath(new URL('./legacy/index.html', import.meta.url)),
        portfolioBlogs: fileURLToPath(new URL('./blogs/index.html', import.meta.url)),
        portfolioV2: fileURLToPath(new URL('./v2/index.html', import.meta.url)),
        portfolioV2Blogs: fileURLToPath(new URL('./v2/blogs/index.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 3000,
  },
})
