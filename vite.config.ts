import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const target = env.VITE_DEV_PROXY_TARGET || 'http://127.0.0.1:3001'
  return {
  plugins: [react()],
  server: { proxy: {
    '/api': { target, changeOrigin: false, rewrite: path => path.replace(/^\/api/, '') },
    '/uploads': { target, changeOrigin: false },
  } },
  }
})
