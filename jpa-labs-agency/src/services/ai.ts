/**
 * Cliente de la API de IA propia (/api/*). La app nunca habla directamente con
 * Claude: lo hace el servidor (server/api.ts), que es quien guarda la clave.
 * Si no hay servidor (p. ej. la demo publicada como artefacto) o faltan
 * credenciales, las pantallas vuelven a las respuestas simuladas.
 */

export type AiState = 'comprobando' | 'conectada' | 'sin-servidor' | 'sin-credenciales' | 'error';

export interface AiTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class AiUnavailable extends Error {
  constructor(public reason: Exclude<AiState, 'comprobando' | 'conectada'>, detail?: string) {
    super(detail ?? reason);
  }
}

let statusPromise: Promise<boolean> | null = null;
let credentialsMissing = false;
let lastError = false;

const EVENT = 'jpa-ai-state';
const notify = () => window.dispatchEvent(new Event(EVENT));
export const onAiStateChange = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
};

/** ¿Hay servidor de IA? (Se comprueba una vez por sesión.) */
export function hasAiServer(): Promise<boolean> {
  statusPromise ??= fetch('./api/status', { headers: { Accept: 'application/json' } })
    .then(async (r) => {
      if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return false;
      const b = (await r.json()) as { ai?: boolean; credentials?: boolean };
      if (b.credentials === false) credentialsMissing = true;
      return b.ai === true;
    })
    .catch(() => false);
  return statusPromise;
}

export async function aiState(): Promise<AiState> {
  if (!(await hasAiServer())) return 'sin-servidor';
  return credentialsMissing ? 'sin-credenciales' : lastError ? 'error' : 'conectada';
}

/**
 * Pide una respuesta al empleado `employeeId` y la va entregando por trozos.
 * Devuelve el texto completo. Lanza AiUnavailable si hay que usar la simulación.
 */
export async function streamReply(
  req: { employeeId: string; mode: 'chat' | 'order'; messages: AiTurn[]; order?: Record<string, unknown> },
  onText: (textSoFar: string) => void,
): Promise<string> {
  if (!(await hasAiServer())) throw new AiUnavailable('sin-servidor');
  if (credentialsMissing) throw new AiUnavailable('sin-credenciales');

  let res: Response;
  try {
    res = await fetch('./api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
  } catch {
    lastError = true;
    notify();
    throw new AiUnavailable('error', 'connection');
  }
  if (!res.ok || !res.body) {
    const code = await res
      .json()
      .then((b: { error?: string }) => b.error)
      .catch(() => undefined);
    if (code === 'no_credentials') {
      credentialsMissing = true;
      notify();
      throw new AiUnavailable('sin-credenciales');
    }
    lastError = true;
    notify();
    throw new AiUnavailable('error', code);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  text += decoder.decode();
  if (!text.trim()) throw new AiUnavailable('error', 'empty');
  if (lastError) {
    lastError = false;
    notify();
  }
  return text;
}

export const aiStateLabel: Record<AiState, string> = {
  comprobando: 'Comprobando conexión con la IA…',
  conectada: 'IA real conectada · Claude',
  'sin-servidor': 'Modo simulado: esta versión no tiene servidor de IA',
  'sin-credenciales': 'Modo simulado: falta iniciar sesión en la API de Claude',
  error: 'Modo simulado: la IA no respondió',
};
