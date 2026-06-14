import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const baseUrl = env.VITE_API_BASE_URL?.replace(/\/$/, '');
  return {
  plugins: [react()],

  base: '/',

  server: {
    port: 5173,
    proxy: {
      '/api/v1': {
        target: baseUrl,
        changeOrigin: true,
        secure: false,
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false, 
    rollupOptions: {
      output: {},
    },
  },
  };
});