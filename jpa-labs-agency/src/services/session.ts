/** Sesión de acceso a la app (la contraseña la comprueba el servidor). */
export interface SessionInfo {
  /** Hay servidor propio (en la demo publicada en Claude no lo hay). */
  server: boolean;
  /** El servidor pide contraseña. */
  protected: boolean;
  authed: boolean;
}

export async function getSession(): Promise<SessionInfo> {
  try {
    const r = await fetch('./api/session', { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return { server: false, protected: false, authed: true };
    const b = (await r.json()) as { protected: boolean; authed: boolean };
    return { server: true, protected: b.protected, authed: b.authed };
  } catch {
    return { server: false, protected: false, authed: true };
  }
}

export async function login(password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const r = await fetch('./api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (r.ok) return { ok: true };
    const b = (await r.json().catch(() => ({}))) as { error?: string; remaining?: number; retryInSeconds?: number };
    if (b.error === 'locked') return { ok: false, message: `Demasiados intentos. Espera ${Math.ceil((b.retryInSeconds ?? 300) / 60)} min y vuelve a probar.` };
    if (b.error === 'wrong_password')
      return { ok: false, message: b.remaining ? `Contraseña incorrecta. Te quedan ${b.remaining} intentos.` : 'Contraseña incorrecta. Acceso bloqueado 5 minutos.' };
    return { ok: false, message: 'No se pudo comprobar la contraseña. Inténtalo de nuevo.' };
  } catch {
    return { ok: false, message: 'Sin conexión con el servidor.' };
  }
}

export async function logout() {
  await fetch('./api/logout', { method: 'POST' }).catch(() => undefined);
  window.location.reload();
}
