// Puente con n8n.
// Max avisa a n8n mediante un webhook cuando pasa algo (informe listo, empresa encontrada,
// borrador creado, email aprobado). n8n decide qué hacer: guardar en Google Sheets,
// crear un BORRADOR en Gmail, avisarte por Telegram…
// Seguridad: un email solo sale cuando TÚ pulsas «Aprobar» y n8n recibe el evento
// «email.aprobado». Max nunca envía nada por su cuenta.
import { useSyncExternalStore } from 'react';

export type N8nEvent =
  | 'informe.diario'
  | 'informe.leido'
  | 'empresa.encontrada'
  | 'email.borrador_creado'
  | 'email.aprobado'
  | 'email.descartado'
  | 'prueba.conexion';

export const EVENT_INFO: Record<N8nEvent, { label: string; what: string; sends: boolean }> = {
  'informe.diario': { label: 'Informe diario', what: 'El resumen del día: empresas nuevas, prioridades y acciones.', sends: false },
  'informe.leido': { label: 'Informe leído', what: 'Has abierto el informe con Max (útil para estadísticas).', sends: false },
  'empresa.encontrada': { label: 'Empresa encontrada', what: 'Max ha encontrado una empresa que encaja con tu cliente ideal.', sends: false },
  'email.borrador_creado': { label: 'Borrador creado', what: 'Max ha redactado un email. Queda como BORRADOR esperando tu aprobación.', sends: false },
  'email.aprobado': { label: 'Email aprobado por ti', what: 'Has pulsado «Aprobar». Es el ÚNICO evento con el que n8n puede enviar un email.', sends: true },
  'email.descartado': { label: 'Email descartado', what: 'Has descartado un borrador. No se envía nada.', sends: false },
  'prueba.conexion': { label: 'Prueba de conexión', what: 'Evento de prueba para comprobar que n8n recibe datos.', sends: false },
};

export interface LogEntry {
  id: number;
  time: string;
  event: N8nEvent;
  payload: Record<string, unknown>;
  result: 'solo-registro' | 'enviado' | 'bloqueado' | 'error';
  note: string;
}

const K_URL = 'jpa-n8n-url';
const K_ON = 'jpa-n8n-on';
const read = (k: string) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

let state = { url: read(K_URL), on: read(K_ON) === '1', log: [] as LogEntry[] };
let seq = 0;
const subs = new Set<() => void>();
const set = (patch: Partial<typeof state>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };

function patchEntry(id: number, patch: Partial<LogEntry>) {
  set({ log: state.log.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
}

export function emit(event: N8nEvent, payload: Record<string, unknown> = {}, force = false) {
  const entry: LogEntry = {
    id: ++seq,
    time: new Date().toLocaleTimeString('es-ES'),
    event,
    payload,
    result: 'solo-registro',
    note: 'Registrado en la demo. n8n no está activado.',
  };
  set({ log: [entry, ...state.log].slice(0, 60) });
  const active = state.url && (state.on || force);
  if (!active) return;
  patchEntry(entry.id, { note: 'Enviando a n8n…' });
  const body = JSON.stringify({ origen: 'jpa-labs-max', modo: 'demo', evento: event, fecha: new Date().toISOString(), datos: payload });
  fetch(state.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    .then((r) => patchEntry(entry.id, r.ok ? { result: 'enviado', note: `n8n respondió ${r.status}.` } : { result: 'error', note: `n8n respondió ${r.status}. Revisa que el flujo esté activo.` }))
    .catch(() => patchEntry(entry.id, {
      result: 'bloqueado',
      note: 'No se pudo contactar con n8n. Dentro de Claude el visor bloquea las conexiones externas: abre la demo en tu navegador (npm run dev) para probarlo de verdad.',
    }));
}

export function setUrl(url: string) { write(K_URL, url.trim()); set({ url: url.trim() }); }
export function setOn(on: boolean) { write(K_ON, on ? '1' : '0'); set({ on }); }
export function clearLog() { set({ log: [] }); }

export function useN8n() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { ...s, emit, setUrl, setOn, clearLog };
}
