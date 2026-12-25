// [config] Vite build configuration splitting vendor React, Framer Motion, and Form/Query chunks

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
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
