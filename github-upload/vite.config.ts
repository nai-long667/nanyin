import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    proxy: {
      // 开发环境代理 API 请求
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    // 代码分割优化
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // 将第三方库单独打包
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor';
            }
            if (id.includes('three') || id.includes('force-graph')) {
              return '3d';
            }
            if (id.includes('framer-motion')) {
              return 'animation';
            }
            if (id.includes('howler')) {
              return 'audio';
            }
          }
        },
      },
    },
  },
})