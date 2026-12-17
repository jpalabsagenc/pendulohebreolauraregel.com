// Llamadas de los agentes y reunión de equipo (DEMO).
// Los agentes solo te llaman a ti, dentro de la app. Nunca llaman ni escriben a clientes,
// y todo lo que redactan queda pendiente de tu aprobación.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Phone, PhoneOff, Send, Hand, SkipForward, X, Users, Lock } from 'lucide-react';
import { useStore } from '../store';
import { CREW, REASON_LABEL, REASON_TONE, companyId, crewById, type CrewAgent } from '../data/crew';
import { say, stopSpeaking, unlockBrowserVoice } from '../lib/speech';
import { AgentFace, MaxAvatar } from './Faces';
import { cx } from './ui';

/** Habla con la voz del agente; si no hay voz, espera lo que tardaría en leerse. */
async function speakAs(text: string, a: CrewAgent | null, onState: (on: boolean) => void, alive: () => boolean) {
  const t0 = Date.now();
  const ok = await say(text, onState, a ? { pitch: a.pitch, rate: a.rate, female: a.female } : { pitch: 0.95, rate: 1.02, female: false });
  const min = Math.min(9000, 900 + text.length * 50);
  if (!ok || Date.now() - t0 < 400) {
    if (!alive()) return;
    onState(true);
    await new Promise((r) => setTimeout(r, min));
    onState(false);
  }
}

/** Tono de llamada con el altavoz del navegador. */
function useRing(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let ctx: AudioContext | null = null;
    let timer: number | undefined;
    try {
      ctx = new AudioContext();
      const beep = () => {
        if (!ctx) return;
        [0, 0.22].forEach((d) => {
          const o = ctx!.createOscillator();
          const g = ctx!.createGain();
          o.frequency.value = d ? 660 : 880;
          g.gain.setValueAtTime(0.0001, ctx!.currentTime + d);
          g.gain.exponentialRampToValueAtTime(0.08, ctx!.currentTime + d + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx!.currentTime + d + 0.18);
          o.connect(g).connect(ctx!.destination);
          o.start(ctx!.currentTime + d);
          o.stop(ctx!.currentTime + d + 0.2);
        });
      };
      beep();
      timer = window.setInterval(beep, 1600);
    } catch { /* sin audio */ }
    return () => { window.clearInterval(timer); ctx?.close().catch(() => {}); };
  }, [on]);
}

interface Line { who: string; text: string; color: string }

export function CallOverlay() {
  const { call, setCall, addDraft, toast, go, setAssistant } = useStore();
  const agent = call ? crewById(call) : null;
  const [phase, setPhase] = useState<'ringing' | 'talking' | 'done'>('ringing');
  const [speaking, setSpeaking] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [answered, setAnswered] = useState(false);
  const [text, setText] = useState('');
  const alive = useRef(true);
  useRing(!!agent && phase === 'ringing');

  useEffect(() => {
    alive.current = true;
    setPhase('ringing'); setLines([]); setAnswered(false); setText(''); setSpeaking(false);
    return () => { alive.current = false; };
  }, [call]);

  const hangUp = useCallback((msg?: string) => {
    alive.current = false;
    stopSpeaking();
    setCall(null);
    if (msg) toast(msg, 'cyan');
  }, [setCall, toast]);

  if (!agent) return null;
  const tone = REASON_TONE[agent.call.reason];

  const agentSays = async (t: string) => {
    setLines((l) => [...l, { who: agent.name, text: t, color: agent.color }]);
    await speakAs(t, agent, setSpeaking, () => alive.current);
  };

  const accept = () => {
    unlockBrowserVoice();
    stopSpeaking();
    setPhase('talking');
    agentSays(`Hola, soy ${agent.name}, del equipo de Max. ${agent.call.says}`);
  };

  const answer = async (label: string, reply: string, draftFor?: string) => {
    if (answered) return;
    setAnswered(true);
    stopSpeaking();
    setLines((l) => [...l, { who: 'Tú', text: label, color: '#168BFF' }]);
    if (draftFor) {
      const id = companyId(draftFor);
      if (id) {
        const d = addDraft(id);
        toast(`${agent.name} ha dejado «${d.subject}» en tu bandeja. No se ha enviado.`, 'amber');
      }
    }
    await agentSays(reply);
    if (alive.current) setPhase('done');
  };

  const custom = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText('');
    answer(t, 'Anotado. Lo tengo en cuenta y te lo dejo en el informe de mañana.');
  };

  return (
    <AnimatePresence>
      <motion.div key={agent.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" role="dialog" aria-label={`Llamada de ${agent.name}`}>
        <motion.div initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} className="holo relative w-[min(440px,100%)] p-5">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
            <span className="text-amber">DEMO · LLAMADA SIMULADA</span>
            <span style={{ color: tone }}>{REASON_LABEL[agent.call.reason].toUpperCase()}</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className={cx('rounded-full p-1', phase === 'ringing' && 'ring-pulse')} style={{ boxShadow: `0 0 40px -6px ${agent.color}` }}>
              <AgentFace color={agent.color} name={agent.id} size={phase === 'ringing' ? 120 : 96} speaking={speaking} female={agent.female} />
            </div>
            <div className="mt-3 text-[20px] font-semibold text-fg">{agent.name}</div>
            <div className="font-mono text-[10.5px] tracking-[0.2em]" style={{ color: agent.color }}>AGENTE · {agent.role.toUpperCase()}</div>
            <div className="mt-1 text-[13px] text-muted">{phase === 'ringing' ? `Te está llamando · ${agent.call.topic}` : agent.call.topic}</div>
          </div>

          {phase === 'ringing' && (
            <div className="mt-6 flex justify-center gap-10">
              <button onClick={() => hangUp(`Llamada rechazada. ${agent.name} lo dejará en el informe de mañana.`)} className="flex flex-col items-center gap-1.5 text-[11.5px] text-muted" aria-label="Rechazar llamada">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red text-white shadow-[0_0_24px_rgba(255,93,108,0.5)]"><PhoneOff size={22} /></span>Rechazar
              </button>
              <button onClick={accept} className="flex flex-col items-center gap-1.5 text-[11.5px] text-muted" aria-label="Aceptar llamada">
                <span className="flex h-14 w-14 animate-bounce items-center justify-center rounded-full bg-green text-ink shadow-[0_0_24px_rgba(24,214,155,0.6)]"><Phone size={22} /></span>Aceptar
              </button>
            </div>
          )}

          {phase !== 'ringing' && (
            <>
              <div className="mt-4 max-h-[180px] space-y-2 overflow-y-auto border-t border-cyan/15 pt-3">
                {lines.map((l, i) => (
                  <div key={i} className="text-[13px] leading-relaxed">
                    <span className="mr-1.5 font-mono text-[10px] tracking-[0.15em]" style={{ color: l.color }}>{l.who.toUpperCase()}</span>
                    <span className="text-fg/90">{l.text}</span>
                  </div>
                ))}
              </div>
              {!answered && lines.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {agent.call.options.map((o) => (
                      <button key={o.label} onClick={() => answer(o.label, o.reply, o.draftFor)} className="border border-cyan/40 bg-cyan/[0.08] px-3 py-2 text-[12.5px] text-cyan hover:bg-cyan/15">{o.label}</button>
                    ))}
                  </div>
                  <form onSubmit={custom} className="flex gap-2">
                    <input value={text} onChange={(e) => setText(e.target.value)} placeholder="O respóndele con tus palabras…" className="h-10 min-w-0 flex-1 border border-cyan/30 bg-[#06101A]/80 px-3 text-[16px] text-fg outline-none placeholder:text-dim focus:border-cyan/70" />
                    <button type="submit" aria-label="Responder" className="flex h-10 w-10 items-center justify-center bg-blue text-white"><Send size={15} /></button>
                  </form>
                </div>
              )}
              <div className="mt-4 flex items-center justify-between gap-2">
                {phase === 'done' && agent.call.options.some((o) => o.draftFor) ? (
                  <button onClick={() => { hangUp(); setAssistant(false); go('inbox'); }} className="border border-amber/50 px-3 py-2 text-[12px] text-amber hover:bg-amber/10">Ver en la bandeja</button>
                ) : <span />}
                <button onClick={() => hangUp(`Llamada con ${agent.name} terminada.`)} className="flex items-center gap-2 rounded-full bg-red px-4 py-2 text-[12.5px] font-medium text-white"><PhoneOff size={15} /> Colgar</button>
              </div>
            </>
          )}
          <div className="mt-4 flex items-start gap-2 text-[11px] text-dim"><Lock size={12} className="mt-0.5 shrink-0" />Los agentes solo te llaman a ti. Nada se envía a un cliente sin tu aprobación.</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

type Speaker = 'max' | string;

export function MeetingRoom() {
  const { meeting, setMeeting } = useStore();
  const [speaker, setSpeaker] = useState<Speaker | null>(null);
  const [talking, setTalking] = useState(false);
  const [step, setStep] = useState(-1); // -1 intro, 0..4 agentes, 5 cierre, 6 terminado
  const [paused, setPaused] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [q, setQ] = useState('');
  const run = useRef(0);

  const close = useCallback(() => {
    run.current++; stopSpeaking(); setMeeting(false);
    setStep(-1); setPaused(false); setLines([]); setSpeaker(null); setTalking(false);
  }, [setMeeting]);

  // Avanza el orden del día; se reinicia al pausar o saltar.
  useEffect(() => {
    if (!meeting || paused || step > 5) return;
    const my = ++run.current;
    const alive = () => run.current === my;
    (async () => {
      const a = step >= 0 && step < CREW.length ? CREW[step] : null;
      const text = step === -1
        ? 'Empezamos la reunión de equipo. Cada agente te cuenta cómo va su trabajo. Puedes interrumpir cuando quieras.'
        : a ? a.report
          : 'Resumen: 37 empresas nuevas, 12 oportunidades, emails esperando tu aprobación y una reunión posible con Glacier Drive. Nada se ha enviado sin tu permiso.';
      setSpeaker(a ? a.id : 'max');
      setLines((l) => [...l, { who: a ? `${a.name} · ${a.role}` : 'Max', text, color: a ? a.color : '#00D9FF' }]);
      await speakAs(text, a, setTalking, alive);
      if (!alive()) return;
      await new Promise((r) => setTimeout(r, 500));
      if (alive()) setStep((s) => s + 1);
    })();
    return () => { run.current++; };
  }, [meeting, step, paused]);

  useEffect(() => {
    if (meeting) unlockBrowserVoice();
  }, [meeting]);

  if (!meeting) return null;
  const current = speaker && speaker !== 'max' ? crewById(speaker) : null;

  const interrupt = () => { run.current++; stopSpeaking(); setTalking(false); setPaused(true); };
  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim();
    if (!t) return;
    setQ('');
    setLines((l) => [...l, { who: 'Tú', text: t, color: '#168BFF' }]);
    const a = current;
    const reply = a ? `Buena pregunta. Lo reviso y te lo dejo detallado en el informe de mañana. ¿Sigo?` : 'Anotado. Lo tengo en cuenta. ¿Seguimos?';
    setLines((l) => [...l, { who: a ? `${a.name} · ${a.role}` : 'Max', text: reply, color: a ? a.color : '#00D9FF' }]);
    const my = ++run.current;
    await speakAs(reply, a, setTalking, () => run.current === my);
  };
  const resume = () => { stopSpeaking(); setPaused(false); setStep((s) => s + 1); };
  const skip = () => { run.current++; stopSpeaking(); setTalking(false); setPaused(false); setStep((s) => s + 1); };
  const done = step > 5;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[92] flex flex-col overflow-hidden text-fg" style={{ background: 'radial-gradient(ellipse at 50% 30%, #0A2233 0%, #03070C 65%)' }} role="dialog" aria-label="Reunión de equipo">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <header className="relative z-10 flex items-center justify-between gap-3 border-b border-cyan/15 px-4 py-3 lg:px-8">
        <div className="flex items-center gap-2.5">
          <Users size={16} className="text-cyan" />
          <span className="font-mono text-[12px] tracking-[0.25em] text-cyan">REUNIÓN DE EQUIPO</span>
          <span className="hidden font-mono text-[10px] tracking-[0.16em] text-amber sm:inline">· DEMO · INFORMES SIMULADOS</span>
        </div>
        <button onClick={close} className="flex items-center gap-1.5 rounded-full bg-red px-3 py-1.5 text-[12px] text-white"><X size={14} /> Salir</button>
      </header>

      <div className="relative z-10 grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden lg:px-8">
        <div className="grid content-start gap-3 sm:grid-cols-[minmax(200px,300px)_minmax(0,1fr)]">
          <div className={cx('holo relative flex flex-col items-center p-3', speaker === 'max' && 'holo-active')}>
            <MaxAvatar speaking={speaker === 'max' && talking} className="aspect-[3/4] w-full max-w-[260px] rounded-lg" />
            <div className="mt-2 font-mono text-[11px] tracking-[0.25em] text-cyan">MAX · DIRIGE</div>
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-2">
            {CREW.map((a, i) => {
              const on = speaker === a.id;
              const reported = step > i;
              return (
                <div key={a.id} className={cx('holo flex items-center gap-3 p-4 transition-all', on && 'holo-active')} style={on ? { borderColor: a.color, boxShadow: `0 0 30px -8px ${a.color}` } : undefined}>
                  <AgentFace color={a.color} name={a.id} size={64} speaking={on && talking} female={a.female} />
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold">{a.name}</div>
                    <div className="font-mono text-[10px] tracking-[0.16em]" style={{ color: a.color }}>{a.role.toUpperCase()}</div>
                    <div className={cx('mt-0.5 text-[11.5px]', on ? 'text-fg' : 'text-dim')}>{on ? (talking ? 'Hablando…' : 'Su turno') : reported ? 'Informe dado ✓' : 'Esperando turno'}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="holo flex min-h-[300px] flex-col lg:min-h-0">
          <div className="border-b border-cyan/15 px-3 py-2 font-mono text-[10.5px] tracking-[0.2em] text-cyan">{done ? 'RESUMEN DE LA REUNIÓN' : 'LO QUE SE ESTÁ DICIENDO'}</div>
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
            {(done ? lines.filter((l) => l.who !== 'Tú') : lines).map((l, i) => (
              <div key={i} className="text-[12.5px] leading-relaxed">
                <div className="font-mono text-[9.5px] tracking-[0.18em]" style={{ color: l.color }}>{l.who.toUpperCase()}</div>
                <div className="text-fg/90">{l.text}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-cyan/15 p-3">
            {done ? (
              <button onClick={close} className="w-full border border-cyan/50 bg-cyan/10 py-2 text-[12.5px] text-cyan">Cerrar reunión</button>
            ) : paused ? (
              <>
                <form onSubmit={ask} className="flex gap-2">
                  <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pregunta algo al equipo…" className="h-10 min-w-0 flex-1 border border-cyan/30 bg-[#06101A]/80 px-3 text-[16px] outline-none placeholder:text-dim focus:border-cyan/70" />
                  <button type="submit" aria-label="Preguntar" className="flex h-10 w-10 items-center justify-center bg-blue text-white"><Send size={15} /></button>
                </form>
                <button onClick={resume} className="w-full border border-green/50 bg-green/10 py-2 text-[12.5px] text-green">Continuar la reunión</button>
              </>
            ) : (
              <div className="flex gap-2">
                <button onClick={interrupt} className="flex flex-1 items-center justify-center gap-1.5 border border-amber/50 bg-amber/10 py-2 text-[12.5px] text-amber"><Hand size={14} /> Interrumpir</button>
                <button onClick={skip} className="flex items-center justify-center gap-1.5 border border-line px-3 py-2 text-[12.5px] text-muted hover:text-fg"><SkipForward size={14} /> Siguiente</button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
