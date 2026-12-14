import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// GitHub Pages 部署在 /<repo>/ 下，base 必须跟着变，否则资源全 404
const base = process.env.APP_BASE ?? '/'

export default defineConfig({
  base,
  plugins: [vue()],
  server: {
    port: 5173
  }
})
