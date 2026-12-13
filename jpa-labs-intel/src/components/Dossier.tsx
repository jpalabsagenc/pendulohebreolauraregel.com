import { motion } from 'motion/react';
import { X, Globe, MapPin, Users, Bot, FileText, ScanSearch, SquareKanban, AlertTriangle } from 'lucide-react';
import { byId, topService, stageHistory } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, CertaintyBadge, Meter, PriorityBadge, ScoreRing, chf } from './ui';

export function Dossier({ id }: { id: string }) {
  const c = byId(id);
  const { openDossier, go, stages, moveStage, toast, history } = useStore();
  const stage = stages[id];
  const hist = [...(history[id] ?? []), ...stageHistory(c)];
  const main = topService(c);

  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => openDossier(null)} />
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 260 }}
        className="fixed inset-y-0 right-0 z-50 flex w-[min(640px,100vw)] flex-col border-l border-line bg-[#0B1017] shadow-[-30px_0_80px_-20px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-start justify-between border-b border-line px-6 py-4">
          <div>
            <div className="label mb-1 text-cyan">Ficha de inteligencia · {c.id.toUpperCase()}</div>
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">{c.name}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12px] text-muted">
              <span className="flex items-center gap-1"><Globe size={12} /> {c.domain}</span>
              <span className="flex items-center gap-1"><MapPin size={12} /> {c.city}, {c.country}</span>
              <span className="flex items-center gap-1"><Users size={12} /> ~{c.employees} empleados</span>
            </div>
          </div>
          <button onClick={() => openDossier(null)} className="border border-line p-1.5 text-muted hover:text-fg"><X size={15} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex items-center gap-5 border border-line bg-surface/60 p-4">
            <ScoreRing value={c.score} />
            <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-2.5">
              <Meter label="Urgencia" value={c.urgency} tone="amber" />
              <Meter label="Impacto esperado" value={c.impact} tone="green" />
              <Meter label="Madurez digital" value={c.maturity} tone="blue" />
              <Meter label="Dificultad de venta" value={c.difficulty} tone="red" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[12.5px] sm:grid-cols-4">
            {[
              ['Prioridad', <PriorityBadge key="p" p={c.priority} />],
              ['Fase', <Badge key="s" tone="cyan">{stage}</Badge>],
              ['Proyecto (est.)', <span key="d" className="num text-fg">{chf(c.deal)}</span>],
              ['Cuota mensual (est.)', <span key="m" className="num text-fg">{chf(c.mrr)}</span>],
            ].map(([k, v]) => (
              <div key={k as string} className="border border-line-soft px-3 py-2">
                <div className="label mb-1">{k}</div>
                {v}
              </div>
            ))}
          </div>

          <section>
            <div className="label mb-2">Perfil de la empresa</div>
            <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-y-1.5 text-[12.5px]">
              <dt className="text-muted">Sector</dt><dd className="text-fg">{c.industry} · {c.sub}</dd>
              <dt className="text-muted">Modelo de negocio</dt><dd className="text-fg">{c.model}</dd>
              <dt className="text-muted">Qué ofrece</dt><dd className="text-fg">{c.offer}</dd>
              <dt className="text-muted">A quién vende</dt><dd className="text-fg">{c.audience}</dd>
              <dt className="text-muted">Facturación (est.)</dt><dd className="num text-fg">CHF {c.revenue.toFixed(1)} M (estimación)</dd>
              <dt className="text-muted">Herramientas que usa</dt><dd className="flex flex-wrap gap-1">{c.stack.map((s) => <Badge key={s}>{s}</Badge>)}</dd>
            </dl>
          </section>

          <section>
            <div className="label mb-2 flex items-center gap-2"><AlertTriangle size={12} className="text-amber" /> Problemas detectados</div>
            <div className="space-y-2">
              {c.pains.map((p) => (
                <div key={p.key} className="border border-line-soft bg-surface/40 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-[13px] font-medium text-fg">{p.problem}</div>
                    <CertaintyBadge c={p.certainty} />
                  </div>
                  <div className="mt-1.5 grid grid-cols-[80px_minmax(0,1fr)] gap-y-1 text-[11.5px]">
                    <span className="text-dim">Prueba</span><span className="text-muted">{p.evidence}</span>
                    <span className="text-dim">Impacto</span><span className="text-muted">{p.impact}</span>
                    <span className="text-dim">Solución</span><span className="text-cyan">{p.solution}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-4 font-mono text-[10.5px] text-dim">
                    <span>GRAVEDAD {'■'.repeat(p.severity)}<span className="text-line">{'■'.repeat(5 - p.severity)}</span></span>
                    <span>CONFIANZA {p.confidence} %</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="label mb-2">Servicios que encajan</div>
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="green">Principal · {main}</Badge>
              {[...new Set(c.pains.map((p) => p.service))].filter((s) => s !== main).map((s) => <Badge key={s} tone="blue">{s}</Badge>)}
            </div>
          </section>

          <section>
            <div className="label mb-2">Quién decide <span className="ml-1 text-amber">· personas ficticias</span></div>
            <div className="divide-y divide-line-soft border border-line-soft">
              {c.people.map((p) => (
                <div key={p.name} className="flex items-center justify-between px-3 py-2 text-[12.5px]">
                  <div>
                    <div className="text-fg">{p.name}</div>
                    <div className="text-[11px] text-muted">{p.title}</div>
                  </div>
                  <Badge>{p.status}</Badge>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="label mb-2">Historial</div>
            <ol className="space-y-1.5 border-l border-line pl-4">
              {hist.map((h, i) => (
                <li key={i} className="relative text-[12px]">
                  <span className="absolute -left-[19px] top-1.5 h-1.5 w-1.5 bg-cyan" />
                  <span className="num mr-2 text-dim">{h.date}</span>
                  <span className="text-muted">{h.text}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line px-6 py-3">
          <Btn variant="outline" icon={ScanSearch} onClick={() => go('scanner', c.id)}>Análisis completo</Btn>
          <Btn variant="outline" icon={Bot} onClick={() => go('sales', c.id)}>Estrategia de venta</Btn>
          <Btn variant="outline" icon={FileText} onClick={() => go('proposal', c.id)}>Propuesta</Btn>
          <Btn
            variant="primary"
            icon={SquareKanban}
            className="ml-auto"
            onClick={() => {
              if (stage === 'Descubierta' || stage === 'Investigada') {
                moveStage(c.id, 'Cualificada');
                toast(`${c.name} pasa a «Cualificada» en el CRM`, 'green');
              } else toast(`${c.name} ya está en el embudo (fase: ${stage})`);
            }}
          >
            Cualificar y pasar al CRM
          </Btn>
        </div>
      </motion.aside>
    </>
  );
}
