// MAX · asistente de voz de JPA LABS.
// Pantalla futurista propia, voz y micrófono. Solo busca, analiza, informa y redacta:
// nunca envía ni publica nada sin la aprobación del usuario.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mic, MicOff, Send, X, Minimize2, Maximize2, Volume2, VolumeX, Lock, Cpu, Mail, Building2, Zap, Workflow, Square, Phone, Users, Sunrise, Radar, Crosshair, Inbox, SquareKanban, Settings } from 'lucide-react';
import { MaxAvatar, AgentFace } from './Faces';
import { CREW } from '../data/crew';
import type { ViewId } from '../store';
import { useStore } from '../store';
import { COMPANIES } from '../data/demo';
import { interpret, type VoiceReply } from '../data/voice';
import { initSpeech, claudeDictation, browserRecognition, say, stopSpeaking, unlockBrowserVoice } from '../lib/speech';
import { cx } from './ui';
import { useN8n } from '../lib/n8n';

type State = 'idle' | 'listening' | 'thinking' | 'speaking';
type MicMode = 'claude' | 'browser' | 'none';
interface Msg { id: number; who: 'max' | 'you'; text: string }

const SCREENS: { id: ViewId; label: string; icon: typeof Mail }[] = [
  { id: 'report', label: 'Hoy', icon: Sunrise }, { id: 'niche', label: 'Buscar', icon: Radar }, { id: 'opportunity', label: 'Empresas', icon: Crosshair },
  { id: 'inbox', label: 'Bandeja', icon: Inbox }, { id: 'crm', label: 'Clientes', icon: SquareKanban }, { id: 'settings', label: 'Ajustes', icon: Settings },
];

const CHIPS = ['Reunión de equipo', 'Dame el informe de hoy', '¿A quién llamo hoy?', 'Busca alquiler de coches de lujo en Suiza', 'Crea un email para Velocità', 'Estrategia para Alpine Dental', 'Abre la bandeja de aprobación'];

const STATE_LABEL: Record<State, string> = { idle: 'EN LÍNEA · ESPERANDO ÓRDENES', listening: 'ESCUCHANDO…', thinking: 'PROCESANDO…', speaking: 'HABLANDO…' };

/** Núcleo animado de Max (anillos, marcas, onda y núcleo). */
export function Reactor({ size = 320, state = 'idle' as State, compact = false }) {
  const speed = state === 'thinking' ? 0.35 : state === 'speaking' || state === 'listening' ? 0.6 : 1;
  const active = state !== 'idle';
  const layer = 'absolute inset-0';
  const bars = compact ? 24 : 56;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className="absolute inset-[-12%] rounded-full" style={{ background: `radial-gradient(circle, rgba(0,217,255,${active ? 0.22 : 0.12}) 0%, rgba(22,139,255,0.06) 40%, transparent 70%)` }} />
      <motion.svg viewBox="0 0 300 300" className={layer} animate={{ rotate: 360 }} transition={{ repeat: Infinity, ease: 'linear', duration: 40 * speed }}>
        <circle cx="150" cy="150" r="146" fill="none" stroke="#168BFF" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="1 5" />
        {!compact && [0, 90, 180, 270].map((a) => (
          <path key={a} d={arc(150, 150, 138, a + 10, a + 62)} fill="none" stroke="#00D9FF" strokeOpacity="0.75" strokeWidth="2" />
        ))}
      </motion.svg>
      <motion.svg viewBox="0 0 300 300" className={layer} animate={{ rotate: -360 }} transition={{ repeat: Infinity, ease: 'linear', duration: 26 * speed }}>
        {Array.from({ length: 90 }, (_, i) => {
          const a = (i / 90) * Math.PI * 2;
          const long = i % 5 === 0;
          const r1 = long ? 116 : 120, r2 = 126;
          return <line key={i} x1={150 + r1 * Math.cos(a)} y1={150 + r1 * Math.sin(a)} x2={150 + r2 * Math.cos(a)} y2={150 + r2 * Math.sin(a)} stroke="#00D9FF" strokeOpacity={long ? 0.8 : 0.3} strokeWidth={long ? 1.4 : 0.8} />;
        })}
      </motion.svg>
      <motion.svg viewBox="0 0 300 300" className={layer} animate={{ rotate: 360 }} transition={{ repeat: Infinity, ease: 'linear', duration: 9 * speed }}>
        <path d={arc(150, 150, 104, 0, 110)} fill="none" stroke="#168BFF" strokeWidth="4" strokeLinecap="round" />
        <path d={arc(150, 150, 104, 150, 200)} fill="none" stroke="#00D9FF" strokeWidth="4" strokeLinecap="round" />
        <path d={arc(150, 150, 104, 240, 320)} fill="none" stroke="#18D69B" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" />
      </motion.svg>
      {/* onda de voz radial */}
      <svg viewBox="0 0 300 300" className={layer}>
        {Array.from({ length: bars }, (_, i) => {
          const a = (i / bars) * 360;
          return (
            <g key={i} transform={`rotate(${a} 150 150)`}>
              <rect
                x="148.8"
                y={compact ? 58 : 64}
                width="2.4"
                height={compact ? 14 : 18}
                rx="1.2"
                fill={state === 'listening' ? '#18D69B' : '#00D9FF'}
                className={active ? 'max-bar' : ''}
                style={{ opacity: active ? 0.9 : 0.25, animationDelay: `${(i * 97) % 700}ms`, animationDuration: `${state === 'thinking' ? 380 : 620 + ((i * 53) % 400)}ms`, transformOrigin: '150px 82px', transformBox: 'view-box' }}
              />
            </g>
          );
        })}
      </svg>
      <svg viewBox="0 0 300 300" className={layer}>
        <defs>
          <radialGradient id="maxcore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#B9F6FF" />
            <stop offset="62%" stopColor="#00D9FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#168BFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="150" cy="150" r="56" fill="none" stroke="#00D9FF" strokeOpacity="0.55" strokeWidth="1.2" />
        <motion.circle
          cx="150" cy="150" r="44" fill="url(#maxcore)"
          animate={{ r: state === 'speaking' ? [42, 50, 44, 48, 42] : state === 'listening' ? [42, 47, 42] : [42, 45, 42] }}
          transition={{ repeat: Infinity, duration: state === 'speaking' ? 0.9 : state === 'listening' ? 1.2 : 3.2, ease: 'easeInOut' }}
          style={{ filter: 'drop-shadow(0 0 18px #00D9FF)' }}
        />
        {!compact && <text x="150" y="155" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="15" letterSpacing="4" fill="#06202A" fontWeight="700">MAX</text>}
      </svg>
    </div>
  );
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`;
}

function Clock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span className="num">{t.toLocaleTimeString('es-ES')}</span>;
}

export function Max() {
  const { assistant: open, setAssistant, go, runNiche, openDossier, focus, addDraft, drafts, toast, setCall, setMeeting, call, meeting } = useStore();
  const n8n = useN8n();
  const [mini, setMini] = useState(false);
  const [state, setState] = useState<State>('idle');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [partial, setPartial] = useState('');
  const [voiceOn, setVoiceOn] = useState(() => { try { return localStorage.getItem('max-voice') !== '0'; } catch { return true; } });
  const [mic, setMic] = useState<MicMode>(() => (browserRecognition() ? 'browser' : 'none'));
  const seq = useRef(0);
  const buf = useRef('');
  const timer = useRef<number | undefined>(undefined);
  const rec = useRef<{ stop: () => void } | null>(null);
  const greeted = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<(t: string) => void>(() => {});
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;

  const push = (who: Msg['who'], text: string) => setMsgs((m) => [...m, { id: ++seq.current, who, text }].slice(-40));

  const speak = useCallback((text: string) => {
    if (!voiceRef.current) { setState('idle'); return; }
    say(text, (on) => setState(on ? 'speaking' : 'idle')).then((ok) => { if (!ok) setState('idle'); });
  }, []);

  // Capacidades de voz (Claude o navegador)
  useEffect(() => {
    initSpeech().then(() => {
      const d = claudeDictation();
      if (!d) return;
      setMic('claude');
      d.onPartial(({ text }) => setPartial(text));
      d.onFinal(({ text }) => {
        buf.current += text;
        setPartial('');
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => { d.stop().catch(() => {}); }, 1400);
      });
      d.onState(({ state: s, reason }) => {
        if (s === 'listening' || s === 'starting') { setState('listening'); return; }
        if (s === 'idle') {
          setPartial('');
          if (reason === 'not_granted' || reason === 'unavailable') setMic(browserRecognition() ? 'browser' : 'none');
          const t = buf.current.trim();
          buf.current = '';
          if (t) submitRef.current(t);
          else setState('idle');
        }
      });
    });
  }, []);

  useEffect(() => { if (call || meeting) { stopSpeaking(); setState('idle'); } }, [call, meeting]);

  useEffect(() => { logRef.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs, partial]);

  // Saludo al abrir por primera vez
  useEffect(() => {
    if (open && !greeted.current) {
      greeted.current = true;
      const pending = drafts.filter((d) => d.status === 'pendiente').length;
      const text = `Hola, soy Max. Hoy he encontrado 37 empresas nuevas y tienes ${pending} emails esperando tu aprobación. Pídeme el informe, una búsqueda o un email. Nunca envío nada sin tu permiso.`;
      push('max', text);
      speak(text);
    }
    if (!open) { stopSpeaking(); setMini(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const act = useCallback((r: VoiceReply) => {
    const a = r.action;
    if (!a) return;
    if (a.type === 'go') go(a.view, a.companyId);
    if (a.type === 'niche') runNiche(a.query);
    if (a.type === 'dossier') openDossier(a.id);
    if (a.type === 'draft') {
      const d = addDraft(a.companyId);
      go('inbox');
      toast(`Max ha redactado «${d.subject}». Espera tu aprobación.`, 'amber');
      n8n.emit('email.borrador_creado', { empresa: COMPANIES.find((c) => c.id === a.companyId)?.name, asunto: d.subject, estado: 'pendiente de aprobación' });
    }
    if (a.type === 'go' && a.view === 'report') n8n.emit('informe.leido', { origen: 'max' });
    setMini(true);
  }, [go, runNiche, openDossier, addDraft, toast, n8n]);

  const submit = useCallback((text: string) => {
    const t = text.trim();
    if (!t) return;
    push('you', t);
    setInput('');
    setState('thinking');
    window.setTimeout(() => {
      const low = t.toLowerCase();
      if (/reuni[oó]n|llamada grupal|equipo/.test(low)) {
        const msg = 'Convoco al equipo. Cada agente te dará su informe.';
        push('max', msg); setState('idle'); setMeeting(true); return;
      }
      const who = CREW.find((a) => low.includes(a.name.toLowerCase()) || low.includes(a.role.toLowerCase()));
      if (/llam/.test(low) && who) {
        push('max', `Te paso con ${who.name}.`); setState('idle'); setCall(who.id); return;
      }
      const r = interpret(t, focus);
      push('max', r.text);
      act(r);
      speak(r.text);
    }, 650);
  }, [focus, act, speak, setMeeting, setCall]);
  submitRef.current = submit;

  function micClick() {
    unlockBrowserVoice();
    stopSpeaking();
    const d = claudeDictation();
    if (state === 'listening') {
      if (mic === 'claude' && d) d.stop().catch(() => {});
      rec.current?.stop();
      return;
    }
    if (mic === 'claude' && d) {
      buf.current = '';
      d.start({ language: 'es' }).catch((e: { code?: string }) => {
        setState('idle');
        if (e?.code === 'not_granted' || e?.code === 'unavailable') {
          setMic(browserRecognition() ? 'browser' : 'none');
          push('max', 'No tengo permiso para usar el micrófono aquí. Puedes escribirme, o activar el micrófono en el menú de permisos de la página.');
        }
      });
      return;
    }
    const r = browserRecognition();
    if (mic === 'browser' && r) {
      buf.current = '';
      r.lang = 'es-ES';
      r.interimResults = true;
      r.continuous = false;
      r.onresult = (ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const res = ev.results[i];
          if (res.isFinal) buf.current += res[0].transcript;
          else interim += res[0].transcript;
        }
        setPartial(interim);
      };
      r.onerror = (e: { error: string }) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
          setMic('none');
          push('max', 'El micrófono está bloqueado en esta vista. Escríbeme abajo: en el iPad puedes pulsar el micrófono del teclado y dictar.');
          inputRef.current?.focus();
        }
      };
      r.onend = () => {
        setPartial('');
        rec.current = null;
        const t = buf.current.trim();
        buf.current = '';
        if (t) submitRef.current(t);
        else setState('idle');
      };
      try { r.start(); rec.current = r; setState('listening'); } catch { setMic('none'); }
      return;
    }
    inputRef.current?.focus();
    push('max', 'Aquí no puedo usar el micrófono directamente. Escríbeme, o en el iPad pulsa el micrófono del teclado para dictar.');
  }

  // Atajo ⌘J / Ctrl+J
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); setAssistant(!open); }
      if (e.key === 'Escape' && open && !mini && state !== 'speaking') setAssistant(false);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, mini, state, setAssistant]);

  const toggleVoice = () => {
    const v = !voiceOn;
    setVoiceOn(v);
    if (!v) { stopSpeaking(); setState('idle'); }
    try { localStorage.setItem('max-voice', v ? '1' : '0'); } catch { /* sin almacenamiento */ }
  };

  const pending = drafts.filter((d) => d.status === 'pendiente').length;
  const lastMax = [...msgs].reverse().find((m) => m.who === 'max');
  const micHint = mic === 'claude' ? 'Micrófono de Claude listo' : mic === 'browser' ? 'Micrófono del navegador listo' : 'En el iPad: pulsa el micrófono del teclado para dictar';
  const top3 = [...COMPANIES].filter((c) => !['Ganada', 'Perdida'].includes(c.stage)).sort((a, b) => b.score - a.score).slice(0, 3);

  const micBtn = (big?: boolean) => (
    <button
      onClick={micClick}
      aria-label={state === 'listening' ? 'Dejar de escuchar' : 'Hablar con Max'}
      className={cx(
        'relative flex shrink-0 items-center justify-center rounded-full border transition-all',
        big ? 'h-16 w-16' : 'h-10 w-10',
        state === 'listening' ? 'border-green bg-green/20 text-green shadow-[0_0_30px_rgba(24,214,155,0.6)]' : 'border-cyan/60 bg-cyan/10 text-cyan shadow-[0_0_24px_rgba(0,217,255,0.35)] hover:bg-cyan/20',
      )}
    >
      {state === 'listening' && <span className="absolute inset-0 animate-ping rounded-full border border-green/60" />}
      {mic === 'none' ? <MicOff size={big ? 24 : 17} /> : state === 'listening' ? <Square size={big ? 20 : 14} /> : <Mic size={big ? 26 : 17} />}
    </button>
  );

  const inputBar = (big?: boolean) => (
    <form onSubmit={(e) => { e.preventDefault(); unlockBrowserVoice(); submit(input); }} className="flex items-center gap-3">
      {micBtn(big)}
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={state === 'listening' ? 'Te escucho…' : 'Habla o escribe una orden para Max…'}
        className={cx('min-w-0 flex-1 border border-cyan/30 bg-[#06101A]/80 px-4 text-fg outline-none placeholder:text-dim focus:border-cyan/70', big ? 'h-12 text-[16px]' : 'h-10 text-[16px]')}
      />
      <button type="submit" aria-label="Enviar orden" className={cx('flex shrink-0 items-center justify-center border border-blue bg-blue/90 text-white hover:bg-blue', big ? 'h-12 w-12' : 'h-10 w-10')}><Send size={16} /></button>
    </form>
  );

  return (
    <>
      {/* Lanzador */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => { unlockBrowserVoice(); setAssistant(true); }}
            className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-cyan/50 bg-[#06101A]/90 py-1.5 pl-1.5 pr-4 shadow-[0_0_40px_-6px_rgba(0,217,255,0.7)] backdrop-blur hover:border-cyan"
            aria-label="Abrir Max"
          >
            <MaxAvatar round className="h-11 w-11" />
            <span className="text-left leading-tight">
              <span className="block font-mono text-[13px] font-semibold tracking-[0.3em] text-cyan">MAX</span>
              <span className="block text-[10.5px] text-muted group-hover:text-fg">Pulsa para hablar</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modo compacto: Max te acompaña mientras navegas */}
      <AnimatePresence>
        {open && mini && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="fixed bottom-3 right-3 z-[55] w-[min(460px,calc(100vw-1.5rem))] border border-cyan/40 bg-[#06101A]/95 shadow-[0_0_60px_-10px_rgba(0,217,255,0.6)] backdrop-blur">
            <div className="flex items-start gap-3 p-3">
              <MaxAvatar round speaking={state === 'speaking'} listening={state === 'listening'} className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="min-w-0 truncate font-mono text-[11px] tracking-[0.2em] text-cyan">MAX <span className="text-dim">· {STATE_LABEL[state].split(' · ')[0].toLowerCase()}</span></span>
                  <span className="flex gap-1">
                    <button onClick={toggleVoice} className="p-1 text-muted hover:text-cyan" aria-label={voiceOn ? 'Silenciar a Max' : 'Activar la voz de Max'}>{voiceOn ? <Volume2 size={14} /> : <VolumeX size={14} />}</button>
                    <button onClick={() => setMini(false)} className="p-1 text-muted hover:text-cyan" aria-label="Pantalla completa"><Maximize2 size={14} /></button>
                    <button onClick={() => setAssistant(false)} className="p-1 text-muted hover:text-red" aria-label="Cerrar Max"><X size={14} /></button>
                  </span>
                </div>
                <p className="mt-1 line-clamp-3 text-[12.5px] leading-relaxed text-fg/90">{partial || lastMax?.text}</p>
              </div>
            </div>
            <div className="border-t border-cyan/20 p-3">{inputBar()}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pantalla completa · Max 2.0 */}
      <AnimatePresence>
        {open && !mini && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="fixed inset-0 z-[70] flex flex-col overflow-hidden text-fg" style={{ background: 'radial-gradient(ellipse at 50% 35%, #0A2435 0%, #03070C 62%)' }}>
            <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
            <div className="max-scan pointer-events-none absolute inset-0" />
            <Corners />

            <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-cyan/15 px-4 py-2.5 lg:px-8">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-green shadow-[0_0_10px_#18D69B]" />
                <span className="font-mono text-[12px] tracking-[0.3em] text-cyan">MAX</span>
                <span className="hidden font-mono text-[10.5px] tracking-[0.2em] text-dim xl:inline">CENTRO DE MANDO · v2.0 DEMO</span>
              </div>
              <nav aria-label="Pantallas" className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
                {SCREENS.map((sc) => (
                  <button key={sc.id} onClick={() => { go(sc.id); setMini(true); }} className="flex shrink-0 items-center gap-1.5 rounded-md border border-cyan/20 bg-cyan/[0.04] px-2.5 py-1.5 text-[12px] text-muted hover:border-cyan/60 hover:text-cyan">
                    <sc.icon size={13} /> {sc.label}
                    {sc.id === 'inbox' && pending > 0 && <span className="bg-amber px-1 font-mono text-[9px] text-ink">{pending}</span>}
                  </button>
                ))}
              </nav>
              <div className="flex items-center gap-1.5">
                <span className="mr-2 hidden font-mono text-[12px] tracking-[0.2em] text-muted lg:block"><Clock /></span>
                <button onClick={toggleVoice} className="flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-[11.5px] text-muted hover:border-cyan/50 hover:text-cyan" aria-label={voiceOn ? 'Silenciar a Max' : 'Activar la voz de Max'}>
                  {voiceOn ? <Volume2 size={13} /> : <VolumeX size={13} />} <span className="hidden sm:inline">{voiceOn ? 'Voz' : 'Sin voz'}</span>
                </button>
                <button onClick={() => setMini(true)} className="border border-line p-1.5 text-muted hover:text-cyan" aria-label="Minimizar"><Minimize2 size={15} /></button>
                <button onClick={() => setAssistant(false)} className="border border-line p-1.5 text-muted hover:text-red" aria-label="Cerrar"><X size={15} /></button>
              </div>
            </header>

            <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 content-start gap-5 overflow-y-auto overflow-x-hidden px-4 py-5 lg:grid-cols-[290px_minmax(0,1fr)_330px] lg:content-normal lg:overflow-hidden lg:px-8">
              {/* Izquierda: paneles flotantes */}
              <aside className="holo-left order-2 min-w-0 space-y-3 lg:order-1 lg:overflow-y-auto lg:pr-1">
                <HudBox title="Hoy">
                  <HudRow icon={Building2} k="Empresas nuevas" v="37" onClick={() => { go('report'); setMini(true); }} />
                  <HudRow icon={Zap} k="Oportunidades" v="12" onClick={() => { go('opportunity'); setMini(true); }} />
                  <HudRow icon={Mail} k="Emails por aprobar" v={String(pending)} tone={pending ? 'amber' : 'green'} onClick={() => { go('inbox'); setMini(true); }} />
                  <HudRow icon={Cpu} k="Agentes activos" v={`${CREW.length}/${CREW.length}`} tone="green" />
                  <HudRow icon={Workflow} k="n8n" v={n8n.url ? 'Conectado' : 'Sin conectar'} tone={n8n.url ? 'green' : 'muted'} onClick={() => { go('automations'); setMini(true); }} />
                </HudBox>
                <HudBox title="Prioridad de hoy">
                  {top3.map((c, i) => (
                    <button key={c.id} onClick={() => { openDossier(c.id); setMini(true); }} className="flex w-full items-center gap-2.5 border-b border-cyan/10 py-2 text-left last:border-0 hover:text-cyan">
                      <span className="num text-[11px] text-cyan">0{i + 1}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-[12.5px]">{c.name}</span><span className="block truncate text-[11px] text-dim">{c.pains[0].problem}</span></span>
                      <span className="num text-[12px] text-green">{c.score}</span>
                    </button>
                  ))}
                </HudBox>
                <div className="holo flex items-start gap-2 p-3 text-[12px] text-green">
                  <Lock size={14} className="mt-0.5 shrink-0" />
                  <span><b>Regla de Max:</b> busca, analiza, informa y redacta. Nada se envía ni se publica sin tu aprobación.</span>
                </div>
              </aside>

              {/* Centro: Max */}
              <section className="order-1 flex min-w-0 flex-col items-center lg:order-2 lg:min-h-0 lg:justify-center">
                <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 18, stiffness: 90 }} className="holo-float relative">
                  <div className="absolute -inset-6 rounded-[40%] opacity-70 blur-2xl" style={{ background: `radial-gradient(circle, ${state === 'listening' ? 'rgba(24,214,155,0.35)' : 'rgba(0,217,255,0.3)'} 0%, transparent 70%)` }} />
                  <MaxAvatar speaking={state === 'speaking'} listening={state === 'listening'} className="relative h-[min(34vh,340px)] w-[min(25.5vh,255px)] rounded-[18px] border border-cyan/40" />
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cyan/40 bg-[#03101A] px-3 py-0.5 font-mono text-[10px] tracking-[0.25em] text-cyan">MAX</span>
                </motion.div>
                <div className={cx('mt-4 font-mono text-[11px] tracking-[0.3em]', state === 'listening' ? 'text-green' : 'text-cyan')}>{STATE_LABEL[state]}</div>
                <div className="mt-2 min-h-[48px] max-w-[640px] text-center text-[16px] leading-snug text-fg lg:text-[18px]">
                  {partial ? <span className="text-green">{partial}</span> : state === 'thinking' ? <span className="text-muted">Analizando…</span> : <span className="text-fg/90">{lastMax?.text.slice(0, 200)}{(lastMax?.text.length ?? 0) > 200 ? '…' : ''}</span>}
                </div>
                <div className="mt-4 w-full max-w-[660px]">
                  {inputBar(true)}
                  <div className="mt-2 text-center text-[11.5px] text-dim">{micHint} · Atajo: ⌘J</div>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {CHIPS.map((c) => (
                      <button key={c} onClick={() => { unlockBrowserVoice(); submit(c); }} className="rounded-md border border-cyan/25 bg-cyan/[0.04] px-2.5 py-1.5 text-[12px] text-muted hover:border-cyan/60 hover:text-cyan">{c}</button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Derecha: equipo y conversación */}
              <aside className="holo-right order-3 flex min-h-0 min-w-0 flex-col gap-3">
                <div className="holo p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10.5px] tracking-[0.2em] text-cyan">TU EQUIPO DE AGENTES</span>
                    <span className="font-mono text-[9.5px] tracking-[0.14em] text-amber">DEMO</span>
                  </div>
                  <div className="space-y-1">
                    {CREW.map((a) => (
                      <div key={a.id} className="flex items-center gap-2.5 rounded-md px-1 py-1 hover:bg-cyan/[0.05]">
                        <AgentFace color={a.color} name={a.id} size={34} female={a.female} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px]"><b className="font-medium">{a.name}</b> <span className="font-mono text-[9.5px] tracking-[0.12em]" style={{ color: a.color }}>{a.role.toUpperCase()}</span></div>
                          <div className="truncate text-[10.5px] text-dim">{a.status}</div>
                        </div>
                        <button onClick={() => { unlockBrowserVoice(); setCall(a.id); }} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-green/40 text-green hover:bg-green/15" aria-label={`Simular llamada de ${a.name}`} title="Simular que te llama"><Phone size={13} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button onClick={() => { unlockBrowserVoice(); setMeeting(true); }} className="flex items-center justify-center gap-1.5 rounded-md border border-cyan/50 bg-cyan/10 py-2 text-[12px] text-cyan hover:bg-cyan/20"><Users size={14} /> Reunión de equipo</button>
                    <button onClick={() => { unlockBrowserVoice(); setCall(CREW[Math.floor(Math.random() * CREW.length)].id); }} className="flex items-center justify-center gap-1.5 rounded-md border border-green/40 bg-green/10 py-2 text-[12px] text-green hover:bg-green/20"><Phone size={14} /> Simular llamada</button>
                  </div>
                </div>
                <div className="holo flex min-h-[240px] flex-1 flex-col lg:min-h-0">
                  <div className="border-b border-cyan/15 px-3 py-2 font-mono text-[10.5px] tracking-[0.2em] text-cyan">CONVERSACIÓN</div>
                  <div ref={logRef} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
                    {msgs.map((m) => (
                      <motion.div key={m.id} initial={{ opacity: 0, x: m.who === 'max' ? -6 : 6 }} animate={{ opacity: 1, x: 0 }} className={cx('text-[12.5px] leading-relaxed', m.who === 'you' ? 'ml-6 rounded-md border border-blue/30 bg-blue/10 px-2.5 py-1.5' : 'mr-4')}>
                        <div className={cx('mb-0.5 font-mono text-[9.5px] tracking-[0.2em]', m.who === 'max' ? 'text-cyan' : 'text-blue')}>{m.who === 'max' ? 'MAX' : 'TÚ'}</div>
                        <div className="whitespace-pre-wrap text-fg/90">{m.text}</div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="border-t border-cyan/15 px-3 py-2 text-[10.5px] text-dim">DEMO · Max y sus agentes responden con reglas locales sobre datos ficticios. No usan IA de pago ni envían nada.</div>
                </div>
              </aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function HudBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="holo p-3">
      <span className="absolute -left-px -top-px h-2.5 w-2.5 border-l border-t border-cyan" />
      <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r border-cyan" />
      <div className="mb-2 font-mono text-[10.5px] tracking-[0.2em] text-cyan">{title.toUpperCase()}</div>
      {children}
    </div>
  );
}

function HudRow({ icon: Icon, k, v, tone = 'cyan', onClick }: { icon: typeof Mail; k: string; v: string; tone?: 'cyan' | 'green' | 'amber' | 'muted'; onClick?: () => void }) {
  const c = { cyan: 'text-cyan', green: 'text-green', amber: 'text-amber', muted: 'text-muted' }[tone];
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={cx('flex w-full items-center gap-2.5 py-1.5 text-left text-[12.5px]', onClick && 'hover:bg-cyan/[0.05]')}>
      <Icon size={13} className="text-dim" />
      <span className="flex-1 text-muted">{k}</span>
      <span className={cx('num', c)}>{v}</span>
    </Tag>
  );
}

function Corners() {
  const b = 'pointer-events-none absolute h-10 w-10 border-cyan/50';
  return (
    <>
      <span className={cx(b, 'left-3 top-3 border-l-2 border-t-2')} />
      <span className={cx(b, 'right-3 top-3 border-r-2 border-t-2')} />
      <span className={cx(b, 'bottom-3 left-3 border-b-2 border-l-2')} />
      <span className={cx(b, 'bottom-3 right-3 border-b-2 border-r-2')} />
    </>
  );
}
