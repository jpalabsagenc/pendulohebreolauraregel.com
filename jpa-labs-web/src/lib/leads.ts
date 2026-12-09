import 'server-only';
import { randomUUID } from 'node:crypto';

/**
 * Destino de los formularios. Dos opciones, configurables con variables de entorno:
 *
 * 1) SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY  → guarda el contacto en la misma base de datos
 *    que la app interna de JPA LABS (tabla `items`, colección `leads`), así aparece en el CRM
 *    con una notificación para el equipo comercial.
 * 2) CONTACT_WEBHOOK_URL → envía el contacto en JSON a un webhook (CRM, n8n, Make, Zapier…).
 *
 * Si no hay ninguno configurado, la API responde 503 y la web dice claramente que NO se envió.
 */

export type LeadInput = {
  kind: 'contact' | 'newsletter';
  lang: 'en' | 'es';
  name?: string;
  company?: string;
  email: string;
  country?: string;
  service?: string;
  budget?: string;
  message?: string;
};

export const destinations = () => ({
  supabase: !!(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)),
  webhook: !!process.env.CONTACT_WEBHOOK_URL,
});

async function upsert(rows: { collection: string; id: string; data: unknown }[]) {
  const url = process.env.SUPABASE_URL!.replace(/\/$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!;
  const r = await fetch(`${url}/rest/v1/items`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows.map((x) => ({ ...x, updated_at: new Date().toISOString() }))),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`supabase ${r.status}`);
}

export async function saveLead(l: LeadInput) {
  const now = new Date().toISOString();
  const id = `web-${Date.now().toString(36)}-${randomUUID().slice(0, 6)}`;
  const dest = destinations();

  if (dest.supabase) {
    if (l.kind === 'newsletter') {
      await upsert([
        { collection: 'subscribers', id, data: { id, email: l.email, lang: l.lang, date: now, source: 'web' } },
      ]);
    } else {
      const notes = [
        `Formulario web (${l.lang.toUpperCase()})`,
        `Email: ${l.email}`,
        l.country ? `País: ${l.country}` : undefined,
        l.service ? `Servicio: ${l.service}` : undefined,
        l.budget ? `Presupuesto: ${l.budget}` : undefined,
        '',
        l.message,
      ]
        .filter((x): x is string => typeof x === 'string')
        .join('\n');
      // Mismo formato que los contactos del CRM de la app interna (src/data/types.ts → Lead).
      const lead = { id, company: l.company || l.name, contact: `${l.name} · ${l.email}`, stage: 'nuevo', value: 0, ownerId: 'leo', source: 'Web jpalabs', lastTouch: now.slice(0, 10), notes };
      const notification = { id: `n-${id}`, title: 'Nuevo contacto desde la web', body: `${l.name}${l.company ? ` (${l.company})` : ''} · ${l.service || 'sin servicio indicado'}`, time: now, kind: 'info', employeeId: 'leo', read: false };
      await upsert([
        { collection: 'leads', id, data: lead },
        { collection: 'notifications', id: notification.id, data: notification },
      ]);
    }
  }

  if (dest.webhook) {
    const r = await fetch(process.env.CONTACT_WEBHOOK_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(process.env.CONTACT_WEBHOOK_SECRET ? { 'X-Webhook-Secret': process.env.CONTACT_WEBHOOK_SECRET } : {}) },
      body: JSON.stringify({ id, receivedAt: now, ...l }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
  }
}
