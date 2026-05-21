import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      input: {
        // Main app entry
        main: resolve(__dirname, 'index.html'),
        // Picture-in-Picture visualizer window (Tauri only)
        pip: resolve(__dirname, 'pip.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three')) return 'three';
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('react-dom') || id.includes('react/') || id.includes('/react/')) {
              return 'react';
            }
          }
        },
      },
    },
  },
})
