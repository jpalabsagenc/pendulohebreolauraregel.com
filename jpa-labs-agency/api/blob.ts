// Función de Vercel para /api/blob (audios y archivos): reutiliza el mismo servidor que en local (server/api.ts).
import type { IncomingMessage, ServerResponse } from 'node:http';
import { apiMiddleware } from '../server/api.js';

export const config = { maxDuration: 60 };

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return apiMiddleware(req, res, () => {
    res.statusCode = 404;
    res.end();
  });
}
