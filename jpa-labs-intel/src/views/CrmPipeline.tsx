import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, GripVertical, History } from 'lucide-react';
import { COMPANIES, STAGES, byId, stageHistory, type Stage } from '../data/demo';
import { useStore } from '../store';
import { DemoNote, Panel, PriorityBadge, ViewHeader, chfK, cx } from '../components/ui';

const TONE: Record<Stage, string> = {
  Descubierta: 'bg-dim', Investigada: 'bg-blue/60', Cualificada: 'bg-blue', Contactada: 'bg-cyan/70', 'Reunión agendada': 'bg-cyan',
  'Propuesta enviada': 'bg-amber', Negociación: 'bg-amber', Ganada: 'bg-green', Perdida: 'bg-red',
};

export default function CrmPipeline() {
  const { stages, moveStage, openDossier, toast, history } = useStore();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [sel, setSel] = useState<string>('c02');

  const cols = useMemo(() => STAGES.map((s) => ({ s, items: COMPANIES.filter((c) => stages[c.id] === s) })), [stages]);
  const open = COMPANIES.filter((c) => !['Ganada', 'Perdida'].includes(stages[c.id]));
  const weighted = open.reduce((a, c) => a + (c.deal + c.mrr * 12) * ((STAGES.indexOf(stages[c.id]) + 1) / 9), 0);

  function move(id: string, s: Stage) {
    if (stages[id] === s) return;
    moveStage(id, s);
    toast(`${byId(id).name} → ${s}`, s === 'Ganada' ? 'green' : s === 'Perdida' ? 'amber' : 'cyan');
  }
  const step = (id: string, d: 1 | -1) => {
    const i = STAGES.indexOf(stages[id]);
    const n = Math.max(0, Math.min(STAGES.length - 1, i + d));
    move(id, STAGES[n]);
  };
  const selC = byId(sel);
  const hist = [...(history[sel] ?? []), ...stageHistory(selC)];

  return (
    <div>
      <ViewHeader title="CRM · Embudo de ventas" subtitle="Arrastra las empresas entre fases (o usa las flechas ‹ › en el iPad). Cada movimiento queda registrado en el historial de la empresa." />
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        {[
          ['Oportunidades abiertas', String(open.length)],
          ['Embudo (valor 1.er año)', chfK(open.reduce((a, c) => a + c.deal + c.mrr * 12, 0))],
          ['Embudo ponderado', chfK(weighted)],
          ['Ya ganado', chfK(COMPANIES.filter((c) => stages[c.id] === 'Ganada').reduce((a, c) => a + c.deal + c.mrr * 12, 0))],
        ].map(([k, v]) => (
          <div key={k} className="border border-line bg-surface/70 px-4 py-3"><div className="label">{k}</div><div className="num mt-1 text-[20px] text-fg">{v}</div></div>
        ))}
      </div>

      <div className="-mx-1 overflow-x-auto pb-3">
        <div className="flex min-w-max gap-3 px-1">
          {cols.map(({ s, items }) => (
            <div
              key={s}
              onDragOver={(e) => { e.preventDefault(); setOver(s); }}
              onDragLeave={() => setOver((o) => (o === s ? null : o))}
              onDrop={() => { if (drag) move(drag, s); setDrag(null); setOver(null); }}
              className={cx('flex w-[232px] flex-col border bg-surface/50 transition-colors', over === s ? 'border-cyan/60 bg-cyan/[0.04]' : 'border-line')}
            >
              <div className="flex items-center justify-between border-b border-line-soft px-3 py-2.5">
                <div className="flex items-center gap-2"><span className={cx('h-2 w-2', TONE[s])} /><span className="label text-fg">{s}</span></div>
                <span className="num text-[11px] text-muted">{items.length}</span>
              </div>
              <div className="num border-b border-line-soft px-3 py-1 text-[10.5px] text-dim">{chfK(items.reduce((a, c) => a + c.deal + c.mrr * 12, 0))}</div>
              <div className="flex min-h-[420px] flex-col gap-2 p-2">
                {items.map((c) => (
                  <motion.div
                    layout
                    layoutId={c.id}
                    key={c.id}
                    draggable
                    onDragStart={() => setDrag(c.id)}
                    onDragEnd={() => setDrag(null)}
                    onClick={() => setSel(c.id)}
                    className={cx('group cursor-grab border bg-ink/70 p-2.5 active:cursor-grabbing', sel === c.id ? 'border-cyan/60' : 'border-line hover:border-line hover:bg-ink')}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[12.5px] font-medium text-fg">{c.name}</div>
                        <div className="truncate text-[11px] text-muted">{c.sub} · {c.city}</div>
                      </div>
                      <GripVertical size={13} className="mt-0.5 shrink-0 text-dim" />
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <PriorityBadge p={c.priority} />
                      <span className="num text-[11px] text-fg">{chfK(c.deal + c.mrr * 12)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-1.5">
                      <button onClick={(e) => { e.stopPropagation(); step(c.id, -1); }} className="p-0.5 text-dim hover:text-cyan" aria-label="Fase anterior" title="Fase anterior"><ChevronLeft size={14} /></button>
                      <button onClick={(e) => { e.stopPropagation(); openDossier(c.id); }} className="font-mono text-[10px] tracking-[0.1em] text-muted hover:text-cyan">FICHA</button>
                      <button onClick={(e) => { e.stopPropagation(); step(c.id, 1); }} className="p-0.5 text-dim hover:text-cyan" aria-label="Fase siguiente" title="Fase siguiente"><ChevronRight size={14} /></button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={`Historial · ${selC.name}`} icon={History}>
          <ol className="space-y-2 border-l border-line pl-4">
            {hist.map((h, i) => (
              <li key={i} className="relative text-[12.5px]">
                <span className={cx('absolute -left-[19px] top-1.5 h-1.5 w-1.5', i === 0 ? 'bg-cyan shadow-[0_0_6px_#00D9FF]' : 'bg-line')} />
                <span className="num mr-2 text-dim">{h.date}</span><span className={i === 0 ? 'text-fg' : 'text-muted'}>{h.text}</span>
              </li>
            ))}
          </ol>
        </Panel>
        <DemoNote>Los cambios del embudo solo duran mientras tengas la página abierta. En la versión real se guardarían y podrían activar seguimientos que tú apruebes.</DemoNote>
      </div>
    </div>
  );
}
