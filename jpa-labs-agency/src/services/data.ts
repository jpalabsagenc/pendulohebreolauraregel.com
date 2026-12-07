/**
 * Datos de la agencia.
 *
 * - Modo REAL: hay servidor con almacenamiento (Supabase en producción, carpeta .data en
 *   local). Todo lo que creas o cambias se guarda y aparece en cualquier dispositivo.
 * - Modo DEMO: no hay servidor (demo publicada en Claude) o falta configurar la base de
 *   datos. Se muestran datos de ejemplo y los cambios se pierden al recargar.
 */
import * as mock from '../data/mock';
import type {
  Approval,
  Automation,
  Campaign,
  Client,
  ContentItem,
  Conversation,
  Expense,
  FileItem,
  Invoice,
  Lead,
  Notification,
  Order,
  Production,
  Project,
  Task,
  Website,
} from '../data/types';

export interface Data {
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  leads: Lead[];
  content: ContentItem[];
  campaigns: Campaign[];
  productions: Production[];
  websites: Website[];
  automations: Automation[];
  invoices: Invoice[];
  expenses: Expense[];
  files: FileItem[];
  orders: Order[];
  conversations: Conversation[];
  approvals: Approval[];
  notifications: Notification[];
}
export type Col = keyof Data;
export type ItemOf<C extends Col> = Data[C][number];

export const COLS: Col[] = [
  'clients', 'projects', 'tasks', 'leads', 'content', 'campaigns', 'productions', 'websites',
  'automations', 'invoices', 'expenses', 'files', 'orders', 'conversations', 'approvals', 'notifications',
];

/**
 * Estado del almacenamiento:
 * ok · no-server (demo en Claude) · not-configured (faltan SUPABASE_URL/KEY) ·
 * needs-setup (falta crear la tabla) · bad-key (clave incorrecta) · error.
 */
export type StorageStatus = 'ok' | 'no-server' | 'not-configured' | 'needs-setup' | 'bad-key' | 'error';

export interface LoadResult {
  mode: 'real' | 'demo';
  status: StorageStatus;
  storage?: 'supabase' | 'local';
  setupSql?: string;
  data: Data;
}

export function emptyData(): Data {
  return Object.fromEntries(COLS.map((c) => [c, []])) as unknown as Data;
}

export function demoData(): Data {
  return structuredClone({
    clients: mock.clients,
    projects: mock.projects,
    tasks: mock.tasks,
    leads: mock.leads,
    content: mock.content,
    campaigns: mock.campaigns,
    productions: mock.productions,
    websites: mock.websites,
    automations: mock.automations,
    invoices: mock.invoices,
    expenses: mock.expenses,
    files: mock.files,
    orders: [],
    conversations: mock.conversations,
    approvals: mock.approvals,
    notifications: mock.notifications,
  });
}

export async function loadData(): Promise<LoadResult> {
  let r: Response;
  try {
    r = await fetch('./api/data', { headers: { Accept: 'application/json' }, cache: 'no-store' });
  } catch {
    return { mode: 'demo', status: 'no-server', data: demoData() };
  }
  if (!(r.headers.get('content-type') ?? '').includes('json')) return { mode: 'demo', status: 'no-server', data: demoData() };
  const b = (await r.json().catch(() => ({}))) as {
    storage?: 'supabase' | 'local';
    collections?: Partial<Record<Col, unknown[]>>;
    error?: string;
    setupSql?: string;
  };
  if (r.ok && b.collections) {
    const data = emptyData();
    // El servidor las devuelve de la más antigua a la más reciente: las mostramos al revés.
    for (const c of COLS) (data[c] as unknown[]) = [...(b.collections[c] ?? [])].reverse();
    return { mode: 'real', status: 'ok', storage: b.storage, data };
  }
  const status: StorageStatus =
    b.error === 'no_storage' ? 'not-configured' : b.error === 'needs_setup' ? 'needs-setup' : b.error === 'bad_key' ? 'bad-key' : r.status === 404 ? 'no-server' : 'error';
  return { mode: 'demo', status, storage: b.storage, setupSql: b.setupSql, data: demoData() };
}

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const b = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) throw new Error(String(b.error ?? r.status));
  return b;
}

export const saveItem = (collection: Col, item: { id: string }) => post('./api/data', { op: 'put', collection, item });
export const deleteItem = (collection: Col, id: string) => post('./api/data', { op: 'del', collection, id });

/** Tamaño máximo de un archivo o audio (lo admite el servidor de Vercel con margen). */
export const MAX_UPLOAD = 3_000_000;

/** Sube un audio o archivo al almacenamiento. Devuelve su id. */
export async function uploadBlob(blob: Blob): Promise<string> {
  if (blob.size > MAX_UPLOAD) throw new Error('too_large');
  const data = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
  const b = await post('./api/blob', { type: blob.type || 'application/octet-stream', data });
  return String(b.id);
}

export const deleteBlob = (id: string) => post('./api/blob', { op: 'del', id });
export const blobUrl = (id: string) => `./api/blob?id=${encodeURIComponent(id)}`;

/** Id nuevo para un registro (corto, ordenable y sin caracteres raros). */
export function newId(prefix: string) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
