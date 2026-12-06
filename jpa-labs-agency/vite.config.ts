import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite abrir el build desde cualquier ruta o servidor estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three';
          if (id.includes('node_modules/react')) return 'react';
        },
      },
    },
  },
});
