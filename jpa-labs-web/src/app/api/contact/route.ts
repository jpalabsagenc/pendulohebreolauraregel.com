import { NextResponse } from 'next/server';
import { destinations, saveLead, type LeadInput } from '@/lib/leads';

export const runtime = 'nodejs';

// Límite sencillo por IP (en memoria, por instancia): 6 envíos cada 10 minutos.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (limited(ip)) return NextResponse.json({ error: 'too_many_requests' }, { status: 429 });

  const len = Number(req.headers.get('content-length') || 0);
  if (len > 20_000) return NextResponse.json({ error: 'too_large' }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }

  // Campo trampa: si un bot lo rellena, respondemos OK sin guardar nada.
  if (str(body.website, 200)) return NextResponse.json({ ok: true });

  const kind = body.kind === 'newsletter' ? 'newsletter' : 'contact';
  const lead: LeadInput = {
    kind,
    lang: body.lang === 'es' ? 'es' : 'en',
    email: str(body.email, 200),
    name: str(body.name, 120),
    company: str(body.company, 160),
    country: str(body.country, 80),
    service: str(body.service, 80),
    budget: str(body.budget, 80),
    message: str(body.message, 5000),
  };
  if (!emailOk(lead.email)) return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  if (kind === 'contact' && (!lead.name || (lead.message?.length ?? 0) < 10 || body.consent !== true))
    return NextResponse.json({ error: 'invalid_fields' }, { status: 400 });

  const d = destinations();
  if (!d.supabase && !d.webhook) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  try {
    await saveLead(lead);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('contact: no se pudo guardar', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'storage_failed' }, { status: 502 });
  }
}
