import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  // CRITICAL: dedupe React + ReactDOM + JSX runtime across the workspace.
  // Without this, Vite's pre-bundler can resolve zustand and other deps
  // against a different React instance than the app code, causing
  // `useCallback is null` and other hook-resolution crashes that surface
  // as runtime errors on every route (caught by React Router's default
  // error boundary). See qa/visual/REPORT.md P0-1.
  resolve: {
    dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'zustand',
      'zustand/middleware',
    ],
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
});
