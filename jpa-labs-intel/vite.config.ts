import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' permite abrir el build desde cualquier ruta o servidor estático.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5174 },
  build: { chunkSizeWarningLimit: 1200 },
});
