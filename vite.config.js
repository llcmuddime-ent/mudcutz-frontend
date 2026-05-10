import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  base: '/',

  server: {
    port: 5173,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:3000',   // Your backend port
        changeOrigin: true,
        secure: false,
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false,           // Only enable when debugging production issues
    rollupOptions: {
      output: {},
    },
  },
});