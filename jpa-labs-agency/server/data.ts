/**
 * API de datos de la agencia (exige sesión iniciada, igual que el resto de /api/):
 *
 *   GET  /api/data                         → { storage, collections: { clients: [...], ... } }
 *   POST /api/data   { op: 'put', collection, item }   → guarda (crea o actualiza) un registro
 *   POST /api/data   { op: 'del', collection, id }     → borra un registro
 *   POST /api/blob   { name, type, data(base64) }      → guarda un audio o archivo → { id }
 *   GET  /api/blob?id=…                    → descarga el audio o archivo
 *   POST /api/blob   { op: 'del', id }                 → borra un audio o archivo
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { getStorage, isCollection, SETUP_SQL } from './storage.js';

type Json = (res: ServerResponse, status: number, body: unknown) => void;
type ReadBody = (r: IncomingMessage, limit?: number) => Promise<string>;

const ID = /^[\w.-]{1,100}$/;
const MAX_ITEM = 400_000; // bytes de JSON por registro
export const MAX_BLOB = 3_000_000; // bytes por archivo (Vercel admite ~4,5 MB por petición en base64)

function noStorage(res: ServerResponse, json: Json) {
  json(res, 503, { error: 'no_storage', setupSql: SETUP_SQL });
}

export async function handleData(req: IncomingMessage, res: ServerResponse, url: string, json: Json, readBody: ReadBody): Promise<boolean> {
  if (url !== '/api/data' && url !== '/api/blob') return false;
  const storage = getStorage();
  if (!storage) {
    noStorage(res, json);
    return true;
  }

  try {
    if (url === '/api/data' && req.method === 'GET') {
      const health = await storage.check();
      if (health !== 'ok') {
        json(res, 503, { error: health, storage: storage.kind, setupSql: SETUP_SQL });
        return true;
      }
      const collections = await storage.list();
      res.setHeader('Cache-Control', 'no-store');
      json(res, 200, { storage: storage.kind, collections });
      return true;
    }

    if (url === '/api/data' && req.method === 'POST') {
      const raw = await readBody(req, MAX_ITEM + 2_000);
      let b: { op?: string; collection?: unknown; id?: unknown; item?: { id?: unknown } };
      try {
        b = JSON.parse(raw);
      } catch {
        json(res, 400, { error: 'bad_request' });
        return true;
      }
      if (!isCollection(b.collection)) {
        json(res, 400, { error: 'bad_collection' });
        return true;
      }
      if (b.op === 'put') {
        const item = b.item;
        if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !ID.test(item.id)) {
          json(res, 400, { error: 'bad_item' });
          return true;
        }
        if (JSON.stringify(item).length > MAX_ITEM) {
          json(res, 413, { error: 'too_large' });
          return true;
        }
        await storage.put(b.collection, item.id, item);
        json(res, 200, { ok: true });
        return true;
      }
      if (b.op === 'del' && typeof b.id === 'string' && ID.test(b.id)) {
        await storage.del(b.collection, b.id);
        json(res, 200, { ok: true });
        return true;
      }
      json(res, 400, { error: 'bad_op' });
      return true;
    }

    if (url === '/api/blob' && req.method === 'GET') {
      const id = new URL(req.url ?? '', 'http://x').searchParams.get('id') ?? '';
      if (!ID.test(id)) {
        json(res, 400, { error: 'bad_id' });
        return true;
      }
      const blob = await storage.getBlob(id);
      if (!blob) {
        json(res, 404, { error: 'not_found' });
        return true;
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', blob.mime);
      res.setHeader('Content-Length', String(blob.body.length));
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.end(blob.body);
      return true;
    }

    if (url === '/api/blob' && req.method === 'POST') {
      const raw = await readBody(req, Math.ceil(MAX_BLOB * 1.4) + 4_000);
      let b: { op?: string; id?: unknown; type?: unknown; data?: unknown };
      try {
        b = JSON.parse(raw);
      } catch {
        json(res, 400, { error: 'bad_request' });
        return true;
      }
      if (b.op === 'del') {
        if (typeof b.id !== 'string' || !ID.test(b.id)) {
          json(res, 400, { error: 'bad_id' });
          return true;
        }
        await storage.delBlob(b.id);
        json(res, 200, { ok: true });
        return true;
      }
      if (typeof b.data !== 'string' || typeof b.type !== 'string' || !/^[\w.+-]+\/[\w.+-]+(;[\w=.+ -]+)?$/.test(b.type)) {
        json(res, 400, { error: 'bad_request' });
        return true;
      }
      const body = Buffer.from(b.data, 'base64');
      if (body.length === 0) {
        json(res, 400, { error: 'empty' });
        return true;
      }
      if (body.length > MAX_BLOB) {
        json(res, 413, { error: 'too_large' });
        return true;
      }
      const id = randomUUID();
      await storage.putBlob(id, b.type.split(';')[0], body);
      json(res, 200, { id, bytes: body.length });
      return true;
    }

    json(res, 405, { error: 'method_not_allowed' });
    return true;
  } catch (err) {
    if (err instanceof Error && err.message === 'too_large') {
      json(res, 413, { error: 'too_large' });
      return true;
    }
    console.error('[datos]', err instanceof Error ? err.message : err);
    json(res, 502, { error: 'storage_error' });
    return true;
  }
}
