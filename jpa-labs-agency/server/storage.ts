/**
 * Almacenamiento real de la agencia.
 *
 * - En producción (Vercel): Supabase. Una tabla `items` guarda cada registro como JSON
 *   (colección + id + datos) y el bucket privado `files` guarda audios y archivos.
 *   Solo el servidor tiene la clave (SUPABASE_SERVICE_ROLE_KEY); el navegador nunca
 *   habla con Supabase directamente.
 * - En local (npm run dev/preview sin Supabase): carpeta .data/ del proyecto.
 * - Sin ninguno de los dos (p. ej. Vercel sin configurar), no hay almacenamiento y la
 *   app se queda en modo demo.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

/** Colecciones que la app puede guardar. Cualquier otra se rechaza. */
export const COLLECTIONS = [
  'clients',
  'projects',
  'tasks',
  'leads',
  'content',
  'campaigns',
  'productions',
  'websites',
  'automations',
  'invoices',
  'expenses',
  'files',
  'orders',
  'conversations',
  'approvals',
  'notifications',
] as const;
export type CollectionName = (typeof COLLECTIONS)[number];
export const isCollection = (c: unknown): c is CollectionName => typeof c === 'string' && (COLLECTIONS as readonly string[]).includes(c);

export type Health = 'ok' | 'needs_setup' | 'bad_key' | 'error';

export interface Storage {
  kind: 'supabase' | 'local';
  check(): Promise<Health>;
  list(): Promise<Record<string, unknown[]>>;
  put(collection: CollectionName, id: string, data: unknown): Promise<void>;
  del(collection: CollectionName, id: string): Promise<void>;
  putBlob(id: string, mime: string, body: Buffer): Promise<void>;
  getBlob(id: string): Promise<{ mime: string; body: Buffer } | null>;
  delBlob(id: string): Promise<void>;
}

/** SQL que hay que ejecutar una vez en Supabase (SQL Editor). También se muestra en Configuración. */
export const SETUP_SQL = `create table if not exists public.items (
  collection text not null,
  id text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);
alter table public.items enable row level security;
grant all on table public.items to service_role;
insert into storage.buckets (id, name, public)
values ('files', 'files', false)
on conflict (id) do nothing;`;

function emptyLists() {
  return Object.fromEntries(COLLECTIONS.map((c) => [c, [] as unknown[]]));
}

// ───────────────────────── Supabase ─────────────────────────

function supabase(url: string, key: string): Storage {
  const base = url.replace(/\/+$/, '');
  // Claves antiguas (JWT «service_role») van también en Authorization; las nuevas (sb_secret_…) solo en apikey.
  const auth = (): Record<string, string> => ({ apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) });

  async function fail(r: Response, what: string): Promise<never> {
    const body = await r.text().catch(() => '');
    throw new Error(`supabase ${what} ${r.status} ${body.slice(0, 200)}`);
  }

  return {
    kind: 'supabase',
    async check() {
      try {
        const r = await fetch(`${base}/rest/v1/items?select=id&limit=1`, { headers: auth() });
        if (r.ok) return 'ok';
        if (r.status === 401 || r.status === 403) return 'bad_key';
        const body = await r.text().catch(() => '');
        if (r.status === 404 || /PGRST205|42P01|does not exist|Could not find the table/i.test(body)) return 'needs_setup';
        return 'error';
      } catch {
        return 'error';
      }
    },
    async list() {
      const out = emptyLists();
      const PAGE = 1000;
      for (let from = 0; ; from += PAGE) {
        const r = await fetch(`${base}/rest/v1/items?select=collection,id,data&order=created_at.asc,id.asc`, {
          headers: { ...auth(), 'Range-Unit': 'items', Range: `${from}-${from + PAGE - 1}` },
        });
        if (!r.ok) await fail(r, 'list');
        const rows = (await r.json()) as { collection: string; id: string; data: unknown }[];
        for (const row of rows) if (isCollection(row.collection)) out[row.collection].push(row.data);
        if (rows.length < PAGE) break;
      }
      return out;
    },
    async put(collection, id, data) {
      const r = await fetch(`${base}/rest/v1/items`, {
        method: 'POST',
        headers: { ...auth(), 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ collection, id, data, updated_at: new Date().toISOString() }),
      });
      if (!r.ok) await fail(r, 'put');
    },
    async del(collection, id) {
      const r = await fetch(`${base}/rest/v1/items?collection=eq.${encodeURIComponent(collection)}&id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { ...auth(), Prefer: 'return=minimal' },
      });
      if (!r.ok) await fail(r, 'delete');
    },
    async putBlob(id, mime, body) {
      const r = await fetch(`${base}/storage/v1/object/files/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: { ...auth(), 'Content-Type': mime, 'x-upsert': 'true' },
        body: new Uint8Array(body),
      });
      if (!r.ok) await fail(r, 'upload');
    },
    async getBlob(id) {
      const r = await fetch(`${base}/storage/v1/object/authenticated/files/${encodeURIComponent(id)}`, { headers: auth() });
      if (r.status === 404 || r.status === 400) return null;
      if (!r.ok) await fail(r, 'download');
      return { mime: r.headers.get('content-type') ?? 'application/octet-stream', body: Buffer.from(await r.arrayBuffer()) };
    },
    async delBlob(id) {
      const r = await fetch(`${base}/storage/v1/object/files/${encodeURIComponent(id)}`, { method: 'DELETE', headers: auth() });
      if (!r.ok && r.status !== 404 && r.status !== 400) await fail(r, 'delete file');
    },
  };
}

// ───────────────────────── Local (.data/) ─────────────────────────

function local(dir: string): Storage {
  const itemsFile = join(dir, 'items.json');
  const blobs = join(dir, 'blobs');
  let queue: Promise<unknown> = Promise.resolve();
  // Escrituras en serie para no pisar el archivo.
  const serial = <T>(fn: () => Promise<T>) => {
    const p = queue.then(fn, fn);
    queue = p.catch(() => undefined);
    return p;
  };
  async function readAll(): Promise<Record<string, Record<string, unknown>>> {
    try {
      return JSON.parse(await readFile(itemsFile, 'utf8'));
    } catch {
      return {};
    }
  }
  async function writeAll(all: Record<string, Record<string, unknown>>) {
    await mkdir(dir, { recursive: true });
    await writeFile(itemsFile, JSON.stringify(all, null, 1));
  }
  return {
    kind: 'local',
    check: async () => 'ok',
    async list() {
      const all = await readAll();
      const out = emptyLists();
      for (const c of COLLECTIONS) out[c] = Object.values(all[c] ?? {});
      return out;
    },
    put: (collection, id, data) =>
      serial(async () => {
        const all = await readAll();
        (all[collection] ??= {})[id] = data;
        await writeAll(all);
      }),
    del: (collection, id) =>
      serial(async () => {
        const all = await readAll();
        if (all[collection]) delete all[collection][id];
        await writeAll(all);
      }),
    async putBlob(id, mime, body) {
      await mkdir(blobs, { recursive: true });
      await writeFile(join(blobs, id), body);
      await writeFile(join(blobs, `${id}.type`), mime);
    },
    async getBlob(id) {
      try {
        const [body, mime] = await Promise.all([readFile(join(blobs, id)), readFile(join(blobs, `${id}.type`), 'utf8')]);
        return { body, mime };
      } catch {
        return null;
      }
    },
    async delBlob(id) {
      await rm(join(blobs, id), { force: true });
      await rm(join(blobs, `${id}.type`), { force: true });
    },
  };
}

let cached: Storage | null | undefined;

/** Devuelve el almacenamiento configurado, o null si no hay ninguno. */
export function getStorage(): Storage | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (url && key) cached = supabase(url, key);
  else if (process.env.LOCAL_DATA_DIR || !process.env.VERCEL) cached = local(resolve(process.env.LOCAL_DATA_DIR || '.data'));
  else cached = null;
  return cached;
}

/** Solo para pruebas: vuelve a leer la configuración. */
export function resetStorageForTests() {
  cached = undefined;
}
