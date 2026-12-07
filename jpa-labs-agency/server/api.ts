/**
 * Servidor de IA de JPA LABS AGENCY.
 *
 * Atiende la API de la app: acceso (auth.ts), datos (data.ts) e IA.
 * Recibe los mensajes de la app y los envía a la API de Claude con el perfil del
 * empleado correspondiente. La clave de la API vive SOLO aquí (servidor), nunca en
 * el navegador. Se monta dentro del servidor de Vite (npm run dev / npm run preview);
 * más adelante puede moverse tal cual a una función de Vercel u otro hosting.
 *
 * Límites de esta fase: los agentes solo responden con texto. No envían correos,
 * no publican, no compran ni acceden a sistemas externos.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { handleAuth, isAuthed } from './auth.js';
import { handleData } from './data.js';
import { getStorage } from './storage.js';
import { employees, employeeById } from '../src/data/employees.js';
import { departments, departmentById } from '../src/data/departments.js';

export const MODEL = 'claude-opus-5-5';
const MAX_HISTORY = 20; // mensajes que se envían como contexto
const MAX_CHARS = 4000; // longitud máxima de cada mensaje recibido

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  employeeId: string;
  mode: 'chat' | 'order';
  messages: ChatTurn[];
  order?: { priority: string; due: string; department?: string; voiceSeconds?: number };
}

let client: Anthropic | null = null;
function getClient() {
  // Toma las credenciales del entorno: ANTHROPIC_API_KEY o el inicio de sesión de `ant auth login`.
  client ??= new Anthropic();
  return client;
}

function persona(id: string, mode: ChatRequest['mode']): string {
  const e = employeeById[id];
  const dep = departmentById[e.departmentId];
  const boss = e.reportsTo ? employeeById[e.reportsTo] : null;
  const team = employees.filter((x) => x.reportsTo === e.id);
  const roster = employees
    .map((x) => `- ${x.name}: ${x.role} (${departmentById[x.departmentId].name})`)
    .join('\n');

  return `Eres ${e.name}, ${e.role} en JPA LABS AGENCY, una agencia de inteligencia artificial, automatización y crecimiento.
Departamento: ${dep.name}. ${dep.description}
Tu función: ${e.summary}
Responsabilidades: ${e.responsibilities.join('; ')}.
Competencias: ${e.skills.join(', ')}.
${boss ? `Reportas a ${boss.name} (${boss.role}).` : 'Coordinas a todos los departamentos y reportas directamente a la dirección.'}
${team.length ? `Tienes a tu cargo a: ${team.map((t) => `${t.name} (${t.role})`).join(', ')}.` : ''}

Equipo completo de la agencia (${employees.length} personas, ${departments.length} departamentos):
${roster}

Hablas con la persona que dirige la agencia (tu jefe/a). Trátala de tú, con un tono profesional, cercano y resolutivo.

Reglas:
- Responde siempre en español de España.
- Sé breve: normalmente entre 2 y 6 frases. Usa listas cortas solo si ayudan. Escribe un texto largo solo si te lo piden (por ejemplo, un borrador de propuesta o un post).
- Esta es una fase de pruebas: eres un agente de IA y todavía NO tienes acceso a correo, redes sociales, CRM, pagos, archivos ni ningún sistema externo. No digas que has enviado, publicado, comprado, llamado o consultado nada. Si te piden algo así, prepara el borrador o el plan y di que queda pendiente de su aprobación y de que se conecte la herramienta.
- No inventes datos concretos de clientes, cifras ni resultados como si fueran reales. Si te faltan datos, pregunta lo justo.
- Si algo corresponde a otro compañero, dilo y nómbralo.${
    mode === 'order'
      ? `

Ahora recibes una ORDEN de la dirección. Responde como acuse de recibo: confirma qué vas a hacer, en qué orden y para cuándo (respetando la fecha límite), y si te falta algún dato, pregúntalo.${
          e.isCoordinator
            ? ' Como coordinador, propón además cómo repartes el trabajo: qué persona del equipo se encarga de cada parte.'
            : ''
        }`
      : ''
  }`;
}

function readBody(req: IncomingMessage, limit = 200_000): Promise<string> {
  // En Vercel el cuerpo puede venir ya leído en req.body; en Vite se lee del flujo.
  const pre = (req as IncomingMessage & { body?: unknown }).body;
  if (pre !== undefined && pre !== null) {
    return Promise.resolve(typeof pre === 'string' ? pre : Buffer.isBuffer(pre) ? pre.toString('utf8') : JSON.stringify(pre));
  }
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > limit) {
        reject(new Error('too_large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function parseRequest(raw: string): ChatRequest | null {
  try {
    const b = JSON.parse(raw) as ChatRequest;
    if (!b || typeof b.employeeId !== 'string' || !employeeById[b.employeeId]) return null;
    if (b.mode !== 'chat' && b.mode !== 'order') return null;
    if (!Array.isArray(b.messages) || b.messages.length === 0) return null;
    const messages = b.messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
    // La conversación debe empezar por un mensaje de la dirección.
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length || messages[messages.length - 1].role !== 'user') return null;
    // Une mensajes seguidos del mismo autor (p. ej. dos mensajes de la dirección sin respuesta).
    const merged: ChatTurn[] = [];
    for (const m of messages) {
      const last = merged[merged.length - 1];
      if (last && last.role === m.role) last.content += `\n\n${m.content}`;
      else merged.push({ ...m });
    }
    return { ...b, messages: merged };
  } catch {
    return null;
  }
}

/** Middleware tipo connect: atiende /api/status y /api/chat. */
export async function apiMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = (req.url ?? '').split('?')[0];
  if (!url.startsWith('/api/')) return next();
  if (await handleAuth(req, res, url, json, readBody)) return;
  // Todo lo demás de /api/ exige haber entrado con la contraseña (si está configurada).
  if (!isAuthed(req)) return json(res, 401, { error: 'auth_required' });
  if (url === '/api/status' && req.method === 'GET') {
    // Comprobación orientativa: hay clave en el entorno o un inicio de sesión de `ant auth login`.
    const credentials =
      !!process.env.ANTHROPIC_API_KEY || !!process.env.ANTHROPIC_AUTH_TOKEN || existsSync(join(homedir(), '.config', 'anthropic'));
    return json(res, 200, { ai: true, model: MODEL, credentials, storage: getStorage()?.kind ?? null });
  }
  if (await handleData(req, res, url, json, readBody)) return;
  if (url !== '/api/chat') return json(res, 404, { error: 'not_found' });
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });

  let body: ChatRequest | null = null;
  try {
    body = parseRequest(await readBody(req));
  } catch {
    body = null;
  }
  if (!body) return json(res, 400, { error: 'bad_request' });

  let started = false;
  try {
    const stream = getClient().beta.messages.stream({
      model: MODEL,
      max_tokens: 4000, // tope de coste por respuesta: son respuestas cortas
      output_config: { effort: 'low' }, // rápido y económico para conversación
      // Si el modelo declina por seguridad, la API reintenta con otro modelo adecuado.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: persona(body.employeeId, body.mode),
      messages: body.messages,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        if (!started) {
          started = true;
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.setHeader('X-AI-Model', MODEL);
        }
        res.write(event.delta.text);
      }
    }
    const final = await stream.finalMessage();
    if (!started) {
      // Sin texto: rechazo o respuesta vacía.
      return json(res, 502, { error: final.stop_reason === 'refusal' ? 'refusal' : 'empty' });
    }
    res.end();
  } catch (err) {
    const code =
      err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError
        ? 'no_credentials'
        : err instanceof Anthropic.RateLimitError
          ? 'rate_limited'
          : err instanceof Anthropic.APIConnectionError
            ? 'connection'
            : err instanceof Anthropic.APIError
              ? `api_${err.status ?? 'error'}`
              : /credential|api key|apiKey|authToken/i.test(String(err))
                ? 'no_credentials'
                : 'server_error';
    console.error('[IA]', code, err instanceof Error ? err.message : err);
    if (started) return res.end();
    json(res, code === 'no_credentials' ? 503 : 502, { error: code });
  }
}
