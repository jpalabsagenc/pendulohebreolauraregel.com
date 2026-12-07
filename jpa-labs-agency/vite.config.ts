import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { apiMiddleware } from './server/api.js';

/** Monta la API de IA (/api/*) dentro del servidor de Vite, en desarrollo y en preview. */
function aiApi(): Plugin {
  return {
    name: 'jpa-ai-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => void apiMiddleware(req, res, next));
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => void apiMiddleware(req, res, next));
    },
  };
}

// base './' permite abrir el build desde cualquier ruta o servidor estático.
export default defineConfig(({ mode }) => {
  // La clave de Claude (si no se usa `ant auth login`) y la contraseña de acceso se leen de .env,
  // que no se sube a Git. Estas variables solo llegan al servidor, nunca al navegador.
  const env = loadEnv(mode, process.cwd(), ['ANTHROPIC_', 'APP_PASSWORD', 'AUTH_SECRET', 'SUPABASE_', 'LOCAL_DATA_DIR']);
  for (const [k, v] of Object.entries(env)) if (v && !process.env[k]) process.env[k] = v;

  return {
    base: './',
    plugins: [react(), aiApi()],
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
  };
});
