import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api/hue': {
        target: 'http://192.168.4.117',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/hue/, '/api/LAvc6K4Y8TF03CzlclMzKurzCB-HrG7c3rQEEDxb'),
        secure: false
      }
    }
  }
})
