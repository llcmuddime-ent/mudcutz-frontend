import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const baseUrl = process.env.VITE_API_BASE_URL || 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],

  base: '/',

  server: {
    port: 5173,
    proxy: {
      '/api/v1': {
        target: baseUrl,   // Your backend port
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