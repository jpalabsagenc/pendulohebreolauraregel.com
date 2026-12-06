/**
 * Acceso con contraseña a la app.
 *
 * - La contraseña se define en el servidor (variable APP_PASSWORD), nunca en la app.
 * - Al entrar se crea una cookie firmada (HttpOnly) válida 30 días.
 * - Cambiar APP_PASSWORD cierra todas las sesiones abiertas.
 * - Tras 5 intentos fallidos desde la misma conexión, se bloquea 5 minutos.
 * - Si APP_PASSWORD no está definida (uso local), la app no pide contraseña.
 *   En Vercel, middleware.ts bloquea todo mientras no esté definida.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'jpa_session';
const SESSION_DAYS = 30;
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60 * 1000;

// Clave de firma de las sesiones: AUTH_SECRET (recomendado) + huella de la contraseña.
// Debe coincidir con la de middleware.ts (protección de páginas en Vercel).
const password = () => process.env.APP_PASSWORD ?? '';
const signingKey = () => `${process.env.AUTH_SECRET || 'jpa-labs'}:${createHash('sha256').update(password()).digest('hex')}`;

export const authEnabled = () => password().length > 0;

function sign(payload: string) {
  return createHmac('sha256', signingKey()).update(payload).digest('base64url');
}

function sameText(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

function readCookie(req: IncomingMessage, name: string) {
  const raw = req.headers.cookie ?? '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function isAuthed(req: IncomingMessage) {
  if (!authEnabled()) return true;
  const token = readCookie(req, COOKIE);
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sameText(sig, sign(exp));
}

function isHttps(req: IncomingMessage) {
  return (req.headers['x-forwarded-proto'] ?? '').toString().includes('https') || Boolean((req.socket as { encrypted?: boolean }).encrypted);
}

function setSession(req: IncomingMessage, res: ServerResponse) {
  const exp = String(Date.now() + SESSION_DAYS * 86_400_000);
  const parts = [`${COOKIE}=${exp}.${sign(exp)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${SESSION_DAYS * 86_400}`];
  if (isHttps(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSession(req: IncomingMessage, res: ServerResponse) {
  const parts = [`${COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Strict', 'Max-Age=0'];
  if (isHttps(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

// Intentos fallidos por conexión (en memoria).
const fails = new Map<string, { n: number; until: number }>();
function clientId(req: IncomingMessage) {
  return (req.headers['x-forwarded-for'] ?? '').toString().split(',')[0].trim() || req.socket.remoteAddress || 'local';
}

type Json = (res: ServerResponse, status: number, body: unknown) => void;

/** Atiende /api/session, /api/login y /api/logout. Devuelve true si ha respondido. */
export async function handleAuth(req: IncomingMessage, res: ServerResponse, url: string, json: Json, readBody: (r: IncomingMessage) => Promise<string>) {
  if (url === '/api/session' && req.method === 'GET') {
    json(res, 200, { protected: authEnabled(), authed: isAuthed(req) });
    return true;
  }
  if (url === '/api/logout' && req.method === 'POST') {
    clearSession(req, res);
    json(res, 200, { ok: true });
    return true;
  }
  if (url === '/api/login' && req.method === 'POST') {
    if (!authEnabled()) {
      json(res, 200, { ok: true });
      return true;
    }
    const id = clientId(req);
    const f = fails.get(id);
    if (f && f.until > Date.now()) {
      json(res, 429, { error: 'locked', retryInSeconds: Math.ceil((f.until - Date.now()) / 1000) });
      return true;
    }
    let given = '';
    try {
      given = String((JSON.parse(await readBody(req)) as { password?: unknown }).password ?? '');
    } catch {
      given = '';
    }
    if (given && sameText(given, password())) {
      fails.delete(id);
      setSession(req, res);
      json(res, 200, { ok: true });
    } else {
      const n = (f && f.until <= Date.now() && f.n >= MAX_FAILS ? 0 : (f?.n ?? 0)) + 1;
      fails.set(id, { n, until: n >= MAX_FAILS ? Date.now() + LOCK_MS : 0 });
      // Pequeña espera para frenar los intentos automáticos.
      await new Promise((r) => setTimeout(r, 600));
      json(res, 401, { error: 'wrong_password', remaining: Math.max(0, MAX_FAILS - n) });
    }
    return true;
  }
  return false;
}
