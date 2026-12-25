// [config] Vite dev proxy (with clear offline 503 error) and vendor chunk configuration

import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

function createBackendProxy(): ProxyOptions {
  return {
    target: 'http://localhost:5000',
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (_err, _req, res) => {
        if (res && 'writeHead' in res && !res.headersSent) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              statusCode: 503,
              success: false,
              code: 'SERVER_UNAVAILABLE',
              message:
                'Backend server is not running on port 5000. Run "npm run dev" in server/ or use Run All in VS Code.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': createBackendProxy(),
      '/health': createBackendProxy(),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-forms': [
            'react-hook-form',
            '@hookform/resolvers',
            'zod',
            '@tanstack/react-query',
          ],
        },
      },
    },
  },
});
