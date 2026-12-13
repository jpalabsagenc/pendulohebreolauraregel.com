import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Send, Sparkles, Copy, Target, MessageSquare, HelpCircle, ShieldAlert, ArrowRight, Loader2, FileText } from 'lucide-react';
import { COMPANIES, byId } from '../data/demo';
import { agentReply, strategy } from '../data/sales';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, PriorityBadge, ViewHeader, cx, inputCls } from '../components/ui';

const COMMANDS = ['Analiza esta empresa.', 'Encuentra su mayor oportunidad de automatización.', 'Prepara una estrategia de venta.', 'Escribe un mensaje personalizado.', 'Responde a las objeciones.', 'Calcula el valor del proyecto.'];

interface Msg { role: 'user' | 'agent'; text: string; id: number }

export default function SalesAgent() {
  const { focus, setFocus, go, toast } = useStore();
  const c = byId(focus);
  const s = strategy(c);
  const [gen, setGen] = useState(0); // 0..9 tarjetas mostradas
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGen(0);
    setMsgs([{ role: 'agent', text: `Asistente de ventas listo. He cargado la ficha de ${c.name}. ¿Qué necesitas? Pulsa un botón de abajo o escríbeme.`, id: ++idRef.current }]);
    const t = setInterval(() => setGen((g) => (g >= 9 ? g : g + 1)), 170);
    return () => clearInterval(t);
  }, [focus, c.name]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [msgs, typing]);

  function ask(text: string) {
    if (!text.trim() || typing) return;
    setMsgs((m) => [...m, { role: 'user', text, id: ++idRef.current }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: 'agent', text: agentReply(c, text), id: ++idRef.current }]);
      setTyping(false);
    }, 900 + Math.random() * 600);
  }

  const cards: { icon: typeof Bot; title: string; body: React.ReactNode; wide?: boolean }[] = [
    { icon: Target, title: 'Resumen de la empresa', body: <p>{s.summary}</p>, wide: true },
    { icon: ShieldAlert, title: 'Problemas principales', body: <ul className="space-y-1">{s.pains.map((p) => <li key={p}>• {p}</li>)}</ul> },
    { icon: Sparkles, title: 'Servicio recomendado', body: <div><Badge tone="green">{s.service}</Badge><p className="mt-2">{s.value}</p></div> },
    { icon: Target, title: 'Enfoque de venta', body: <p>{s.angle}</p> },
    { icon: Sparkles, title: 'Propuesta de valor', body: <p>{s.value}</p> },
    {
      icon: MessageSquare, title: 'Primer mensaje sugerido', wide: true,
      body: (
        <div>
          <p className="border-l-2 border-cyan/60 pl-3 text-fg">{s.opening}</p>
          <Btn variant="ghost" icon={Copy} className="mt-2 px-1.5" onClick={() => { navigator.clipboard?.writeText(s.opening); toast('Mensaje copiado. Revísalo antes de enviarlo.', 'green'); }}>Copiar</Btn>
        </div>
      ),
    },
    { icon: HelpCircle, title: 'Preguntas para la llamada', body: <ol className="list-decimal space-y-1 pl-4">{s.questions.map((q) => <li key={q}>{q}</li>)}</ol> },
    { icon: ShieldAlert, title: 'Posibles objeciones', body: <div className="space-y-2">{s.objections.map((o) => <div key={o.o}><div className="text-fg">{o.o}</div><div className="text-cyan">→ {o.a}</div></div>)}</div> },
    { icon: ArrowRight, title: 'Siguiente paso recomendado', body: <p className="text-green">{s.next}</p>, wide: true },
  ];

  return (
    <div>
      <ViewHeader
        title="Asistente de ventas"
        subtitle="Elige una empresa y obtén su estrategia de venta completa; después habla con el asistente para afinarla."
        actions={
          <>
            <select value={focus} onChange={(e) => setFocus(e.target.value)} className={cx(inputCls, 'h-9 w-[260px]')}>
              {COMPANIES.map((x) => <option key={x.id} value={x.id} className="bg-surface">{x.name}</option>)}
            </select>
            <Btn variant="primary" icon={FileText} onClick={() => go('proposal', c.id)}>Generar propuesta</Btn>
          </>
        }
      />
      <div className="mb-5"><DemoNote>Las respuestas se generan con plantillas a partir de los datos demo para enseñar la experiencia. No se usa ninguna IA real y no se envía nada a nadie.</DemoNote></div>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <h2 className="text-[18px] font-semibold text-fg">{c.name}</h2>
            <PriorityBadge p={c.priority} />
            <span className="num text-[12px] text-muted">puntuación {c.score}</span>
            {gen < 9 && <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-cyan"><Loader2 size={12} className="animate-spin" /> GENERANDO ESTRATEGIA</span>}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <AnimatePresence>
              {cards.slice(0, gen).map((k) => (
                <motion.div key={`${focus}-${k.title}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx('border border-line bg-surface/70 p-3.5', k.wide && 'md:col-span-2')}>
                  <div className="label mb-2 flex items-center gap-2"><k.icon size={12} className="text-cyan" /> {k.title}</div>
                  <div className="text-[12.5px] leading-relaxed text-muted">{k.body}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <Panel title="Habla con el asistente" icon={Bot} actions={<span className="flex items-center gap-1.5 font-mono text-[10px] text-green"><span className="h-1.5 w-1.5 rounded-full bg-green" /> ACTIVO · SIMULADO</span>} className="flex h-[720px] flex-col xl:sticky xl:top-4" bodyClass="flex min-h-0 flex-1 flex-col p-0">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cx('max-w-[88%] whitespace-pre-wrap px-3 py-2 text-[12.5px] leading-relaxed', m.role === 'user' ? 'border border-blue/40 bg-blue/15 text-fg' : 'border border-line bg-ink/60 text-fg/90')}>
                  {m.role === 'agent' && <div className="mb-1 font-mono text-[9.5px] tracking-[0.14em] text-cyan">ASISTENTE DE VENTAS</div>}
                  {m.text}
                </div>
              </motion.div>
            ))}
            {typing && <div className="flex items-center gap-1.5 font-mono text-[11px] text-cyan"><Loader2 size={12} className="animate-spin" /> pensando…</div>}
            <div ref={endRef} />
          </div>
          <div className="border-t border-line p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {COMMANDS.map((cmd) => (
                <button key={cmd} onClick={() => ask(cmd)} className="border border-line px-2 py-1 text-[11px] text-muted hover:border-cyan/50 hover:text-cyan">{cmd}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escribe tu petición…" className={cx(inputCls, 'h-9')} />
              <Btn variant="primary" icon={Send} type="submit" disabled={typing}>Enviar</Btn>
            </form>
          </div>
        </Panel>
      </div>
    </div>
  );
}
