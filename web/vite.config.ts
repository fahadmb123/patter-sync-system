// [config] Vite dev proxy (logs target errors in terminal, returns clean 503 JSON to UI) and vendor chunking

import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

function createBackendProxy(): ProxyOptions {
  return {
    target: 'http://localhost:5000',
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (err, _req, res) => {
        console.error('[vite-proxy] Backend unreachable at http://localhost:5000:', err.message);

        if (res && 'writeHead' in res && !res.headersSent) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              statusCode: 503,
              success: false,
              code: 'SERVICE_UNAVAILABLE',
              message: 'Our service is temporarily unavailable. Please try again shortly.',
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
