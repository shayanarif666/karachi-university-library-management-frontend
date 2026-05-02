import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // If a full API URL is provided via env, skip proxy entirely.
  // Otherwise proxy /api  →  local backend at localhost:5000
  const apiTarget = env.VITE_API_BASE_URL
    ? undefined
    : 'http://localhost:5000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      ...(apiTarget && {
        proxy: {
          '/api': {
            target: apiTarget,
            changeOrigin: true,
          },
        },
      }),
    },
  };
});
