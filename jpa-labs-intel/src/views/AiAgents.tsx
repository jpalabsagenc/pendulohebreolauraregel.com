import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Cpu, Power, Pause, Play, Workflow, ArrowRight } from 'lucide-react';
import { AGENTS, COMPANIES, type Agent, type AgentState } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, STATE_TONE, Sparkline, ViewHeader, cx } from '../components/ui';

const TASKS: Record<string, string[]> = {
  scout: ['Buscando empresas de movilidad', 'Buscando clínicas', 'Buscando hoteles y restaurantes'],
  research: ['Preparando ficha', 'Revisando presencia digital', 'Identificando herramientas'],
  pain: ['Clasificando hallazgos', 'Puntuando gravedad', 'Separando pruebas de hipótesis'],
  match: ['Emparejando servicios', 'Calculando valor del proyecto', 'Ordenando oportunidades'],
  signal: ['Vigilando ofertas de empleo', 'Vigilando noticias de expansión', 'Vigilando cambios tecnológicos'],
  lead: ['Identificando quién decide', 'Ordenando decisores'],
  sales: ['Redactando mensaje', 'Preparando preguntas para la llamada'],
  proposal: ['Redactando propuesta', 'Calculando precio'],
  follow: ['Programando recordatorios'],
};

export default function AiAgents() {
  const { toast } = useStore();
  const [agents, setAgents] = useState<Agent[]>(AGENTS);

  useEffect(() => {
    const t = setInterval(() => {
      setAgents((list) =>
        list.map((a, i) => {
          if (a.state === 'APAGADO') return a;
          const roll = (Date.now() / 1000 + i * 37) % 7;
          const state: AgentState = roll < 3 ? 'PROCESANDO' : roll < 5.5 ? 'ACTIVO' : 'EN ESPERA';
          const c = COMPANIES[Math.floor(Math.random() * COMPANIES.length)];
          const verbs = TASKS[a.id];
          return {
            ...a,
            state,
            tasks: a.tasks + (state === 'PROCESANDO' ? 1 : 0),
            last: state === 'EN ESPERA' ? 'Esperando trabajo' : `${verbs[Math.floor(Math.random() * verbs.length)]} · ${c.name}`,
            load: [...a.load.slice(1), state === 'PROCESANDO' ? 60 + Math.random() * 35 : state === 'ACTIVO' ? 30 + Math.random() * 25 : 8 + Math.random() * 10],
          };
        }),
      );
    }, 2600);
    return () => clearInterval(t);
  }, []);

  const toggle = (id: string) =>
    setAgents((l) => l.map((a) => {
      if (a.id !== id) return a;
      const off = a.state !== 'APAGADO';
      toast(`${a.name}: ${off ? 'pausado' : 'reanudado'} (simulación)`, off ? 'amber' : 'green');
      return { ...a, state: off ? 'APAGADO' : 'ACTIVO', last: off ? 'Pausado por el usuario' : 'Reanudado por el usuario' };
    }));

  const counts = (['ACTIVO', 'PROCESANDO', 'EN ESPERA', 'APAGADO'] as AgentState[]).map((s) => [s, agents.filter((a) => a.state === s).length] as const);

  return (
    <div>
      <ViewHeader title="Agentes de IA" subtitle="El equipo automático detrás de la plataforma. Cada agente se encarga de un paso, desde descubrir empresas hasta el seguimiento." />
      <div className="mb-5"><DemoNote>Los agentes están simulados en esta demo. En la versión real, cualquier agente que contacte a una persona o publique algo solo actúa con tu aprobación.</DemoNote></div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {counts.map(([s, n]) => (
          <div key={s} className="flex items-center justify-between border border-line bg-surface/70 px-4 py-3">
            <Badge tone={STATE_TONE[s]}>{s}</Badge>
            <span className="num text-[22px] text-fg">{n}</span>
          </div>
        ))}
      </div>

      <Panel title="Cadena de trabajo (en este orden)" icon={Workflow} className="mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {agents.map((a, i) => (
            <div key={a.id} className="flex items-center gap-1.5">
              <div className={cx('flex items-center gap-2 border px-2.5 py-1.5 text-[11.5px]', a.state === 'PROCESANDO' ? 'border-cyan/60 text-cyan' : a.state === 'APAGADO' ? 'border-red/30 text-dim' : 'border-line text-fg')}>
                <span className={cx('h-1.5 w-1.5 rounded-full', a.state === 'PROCESANDO' ? 'blink bg-cyan' : a.state === 'ACTIVO' ? 'bg-green' : a.state === 'EN ESPERA' ? 'bg-dim' : 'bg-red')} />
                {a.name}
              </div>
              {i < agents.length - 1 && <ArrowRight size={12} className="text-dim" />}
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {agents.map((a) => (
          <motion.div key={a.id} layout className={cx('relative border bg-surface/70 p-4', a.state === 'PROCESANDO' ? 'border-cyan/40' : 'border-line')}>
            {a.state === 'PROCESANDO' && <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="scanline sweep h-1/2 w-full" /></div>}
            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={cx('flex h-9 w-9 items-center justify-center border', a.state === 'APAGADO' ? 'border-line text-dim' : 'border-cyan/40 bg-cyan/[0.07] text-cyan')}><Cpu size={16} strokeWidth={1.5} /></div>
                <div>
                  <div className="text-[14px] font-medium text-fg">{a.name}</div>
                  <div className="text-[11.5px] text-muted">{a.role}</div>
                </div>
              </div>
              <Badge tone={STATE_TONE[a.state]}>{a.state}</Badge>
            </div>
            <div className="relative mt-4 grid grid-cols-3 gap-2 text-[11.5px]">
              <div><div className="label">Tareas</div><div className="num mt-0.5 text-[16px] text-fg">{a.tasks.toLocaleString('de-CH')}</div></div>
              <div><div className="label">Acierto</div><div className="num mt-0.5 text-[16px] text-green">{a.success} %</div></div>
              <div className="flex items-end justify-end"><Sparkline data={a.load} w={90} h={30} color={a.state === 'APAGADO' ? '#5B6878' : '#00D9FF'} /></div>
            </div>
            <div className="relative mt-3 border-t border-line-soft pt-2.5">
              <div className="label mb-0.5">Última actividad</div>
              <div className="truncate text-[12px] text-muted">{a.last}</div>
            </div>
            <div className="relative mt-3 flex gap-2">
              <Btn variant="outline" icon={a.state === 'APAGADO' ? Play : Pause} onClick={() => toggle(a.id)}>{a.state === 'APAGADO' ? 'Reanudar' : 'Pausar'}</Btn>
              <Btn variant="ghost" icon={Power} onClick={() => toast(`${a.name}: revisión correcta (simulada)`, 'green')}>Revisar estado</Btn>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
