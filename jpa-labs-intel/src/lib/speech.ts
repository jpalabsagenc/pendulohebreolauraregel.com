// Entrada y salida de voz con varias vías, según dónde se abra la app:
//  1. Dentro de Claude (navegador Chromium / app de escritorio): dictado y voz de Claude (capabilities dictation y tts).
//  2. Fuera de Claude (local, Vercel, Safari en iPad): reconocimiento y voz del propio navegador.
//  3. Si no hay micrófono disponible: se escribe (en el iPad, con el micrófono del teclado).
/* eslint-disable @typescript-eslint/no-explicit-any */

type Unsub = () => void;
interface DictationNS {
  start: (o?: { language?: string }) => Promise<void>;
  stop: () => Promise<void>;
  onPartial: (h: (e: { text: string }) => void) => Unsub;
  onFinal: (h: (e: { text: string }) => void) => Unsub;
  onState: (h: (e: { state: string; reason?: string }) => void) => Unsub;
}
interface TtsNS {
  speak: (text: string, o?: { language?: string; voice?: string }) => Promise<unknown>;
  stop: () => Promise<void>;
  onState: (h: (e: { state: string; reason?: string }) => void) => Unsub;
  soundButton?: (el: Element | null, o?: { tone?: 'light' | 'dark' }) => Promise<boolean>;
  onSound?: (h: (e: { drawn: boolean; on: boolean }) => void) => Unsub;
}

const claudeUse = (name: string): Promise<any> => {
  const c = (window as any).claude;
  if (!c?.use) return Promise.resolve(null);
  return c.use(name).catch(() => null);
};

let dictation: DictationNS | null = null;
let tts: TtsNS | null = null;
let ready = false;

/** Carga las capacidades de Claude (si las hay). Se llama al abrir la app. */
export async function initSpeech(): Promise<void> {
  const [d, t] = await Promise.all([claudeUse('dictation'), claudeUse('tts')]);
  dictation = d;
  tts = t;
  ready = true;
}
export const speechReady = () => ready;
export const claudeDictation = () => dictation;
export const claudeTts = () => tts;

/** Reconocimiento de voz del navegador (Chrome, Safari en iPad/iPhone fuera de Claude). */
export function browserRecognition(): any | null {
  const R = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  return R ? new R() : null;
}

/** Desbloquea la voz del navegador en iOS: tiene que empezar dentro de un toque. */
export function unlockBrowserVoice() {
  try {
    const s = window.speechSynthesis;
    if (s && !s.speaking) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      s.speak(u);
    }
  } catch { /* sin voz del navegador */ }
}

let ttsDenied = false;

/** Lee un texto en voz alta. Devuelve false si no hay voz disponible. */
export interface VoiceOpts { pitch?: number; rate?: number; female?: boolean }

export async function say(text: string, onState?: (speaking: boolean) => void, opts: VoiceOpts = {}): Promise<boolean> {
  const clean = text.slice(0, 1900);
  if (tts) {
    if (ttsDenied) return false;
    onState?.(true);
    try {
      await tts.speak(clean, { language: 'es' });
      return true;
    } catch (e: any) {
      if (e?.code === 'not_granted' || e?.code === 'unavailable') ttsDenied = true;
      return false;
    } finally {
      onState?.(false);
    }
  }
  const s = window.speechSynthesis;
  if (!s) return false;
  return new Promise((resolve) => {
    try {
      s.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'es-ES';
      const es = s.getVoices().filter((x) => x.lang?.toLowerCase().startsWith('es'));
      const fem = /(female|mujer|m[oó]nica|paulina|helena|laura|elvira|lucia|luc[ií]a|marisol|google español)/i;
      const v = opts.female === undefined ? es[0] : es.find((x) => fem.test(x.name) === opts.female) ?? es[0];
      if (v) u.voice = v;
      u.rate = opts.rate ?? 1.03;
      u.pitch = opts.pitch ?? 1;
      u.onstart = () => onState?.(true);
      u.onend = () => { onState?.(false); resolve(true); };
      u.onerror = () => { onState?.(false); resolve(false); };
      s.speak(u);
    } catch {
      onState?.(false);
      resolve(false);
    }
  });
}

export function stopSpeaking() {
  try { tts?.stop().catch(() => {}); } catch { /* nada */ }
  try { window.speechSynthesis?.cancel(); } catch { /* nada */ }
}
