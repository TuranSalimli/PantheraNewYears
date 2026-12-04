import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // React ayrı faylda: kod dəyişəndə brauzer onu yenidən yükləmir
        manualChunks: { react: ['react', 'react-dom'] },
      },
    },
  },
});
