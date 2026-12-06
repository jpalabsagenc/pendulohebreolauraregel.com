/**
 * Protección de TODA la app en Vercel (páginas, scripts y modelos 3D), no solo de la IA.
 * Sin sesión válida se muestra la pantalla de acceso. Si APP_PASSWORD no está configurada,
 * no se sirve nada (falla cerrada). La firma de la sesión es la misma que en server/auth.ts.
 * En local (npm run dev) este archivo no se usa: allí protege la pantalla de la app.
 */
import { next } from '@vercel/functions';

export const config = {
  // Todo excepto las rutas que el propio servidor ya protege o que necesita la pantalla de acceso.
  matcher: ['/((?!api/|brand/|manifest\\.webmanifest).*)'],
};

const COOKIE = 'jpa_session';
const enc = new TextEncoder();

function b64url(buf: ArrayBuffer) {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256hex(text: string) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function validSession(cookieHeader: string | null, password: string) {
  const raw = (cookieHeader ?? '').split(';').map((p) => p.trim()).find((p) => p.startsWith(`${COOKIE}=`));
  if (!raw) return false;
  const [exp, sig] = decodeURIComponent(raw.slice(COOKIE.length + 1)).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const keyText = `${process.env.AUTH_SECRET || 'jpa-labs'}:${await sha256hex(password)}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(keyText), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = b64url(await crypto.subtle.sign('HMAC', key, enc.encode(exp)));
  return sameText(sig, expected);
}

export default async function middleware(request: Request) {
  const password = process.env.APP_PASSWORD ?? '';
  if (!password) {
    return new Response(page('Falta configurar la contraseña', '<p>Añade la variable <b>APP_PASSWORD</b> en Vercel (Settings → Environment Variables) y vuelve a publicar. Hasta entonces la app no se muestra.</p>'), {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  if (await validSession(request.headers.get('cookie'), password)) return next();

  const accept = request.headers.get('accept') ?? '';
  if (!accept.includes('text/html')) return new Response('Acceso no autorizado', { status: 401, headers: { 'cache-control': 'no-store' } });
  return new Response(page('Acceso privado', LOGIN_FORM), {
    status: 401,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

const LOGIN_FORM = `
<form id="f">
  <label for="pw">Contraseña</label>
  <input id="pw" type="password" autocomplete="current-password" autofocus required />
  <div id="err"></div>
  <button type="submit">Entrar</button>
  <small>La sesión se recuerda 30 días en este dispositivo.</small>
</form>
<script>
  const f = document.getElementById('f'), pw = document.getElementById('pw'), err = document.getElementById('err'), btn = f.querySelector('button');
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); btn.disabled = true; btn.textContent = 'Comprobando…'; err.textContent = '';
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw.value }) });
      if (r.ok) { location.reload(); return; }
      const b = await r.json().catch(() => ({}));
      err.textContent = b.error === 'locked' ? 'Demasiados intentos. Espera unos minutos.' : b.remaining ? 'Contraseña incorrecta. Te quedan ' + b.remaining + ' intentos.' : 'Contraseña incorrecta. Acceso bloqueado 5 minutos.';
    } catch { err.textContent = 'Sin conexión con el servidor.'; }
    pw.value = ''; btn.disabled = false; btn.textContent = 'Entrar';
  });
</script>`;

function page(title: string, body: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="robots" content="noindex" />
<title>JPA LABS AGENCY — ${title}</title>
<link rel="manifest" href="/manifest.webmanifest" />
<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="JPA LABS" />
<meta name="theme-color" content="#0a0a0b" />
<style>
  *{box-sizing:border-box} html,body{height:100%;margin:0}
  body{display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at top,#1d1d21 0%,#0a0a0b 70%);color:#e9e9eb;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
  .card{width:min(360px,100%);background:#141416;border:1px solid #26262a;border-radius:18px;padding:28px 24px;text-align:center}
  img{width:84px;height:84px;border-radius:50%;margin-bottom:10px}
  h1{font-size:15px;letter-spacing:.12em;margin:0} .sub{color:#8a8a90;font-size:12px;margin:4px 0 18px}
  label{display:block;text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8a8a90;margin-bottom:8px}
  input{width:100%;height:44px;font-size:16px;color:#fff;background:#1a1a1d;border:1px solid #33333a;border-radius:10px;padding:0 12px;outline:none}
  button{width:100%;height:42px;margin-top:14px;border:0;border-radius:10px;background:#e9e9eb;color:#0b0b0c;font-weight:600;font-size:14px}
  button:disabled{opacity:.5} #err{color:#fca5a5;font-size:13px;margin-top:10px;text-align:left;min-height:1px}
  small{display:block;color:#8a8a90;font-size:11px;margin-top:14px} p{color:#b5b5ba}
</style></head><body><div class="card">
<img src="/brand/logo-256.png" alt="JPA LABS" /><h1>JPA LABS AGENCY</h1><div class="sub">${title}</div>${body}
</div></body></html>`;
}
