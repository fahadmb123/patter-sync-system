import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

function createApiProxy(): ProxyOptions {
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
              code: 'SERVICE_UNAVAILABLE',
              message: 'Authentication service is currently unavailable.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api': createApiProxy(),
      '/health': createApiProxy(),
      '/socket.io': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
        },
      },
    },
  },
});
