import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, Cell } from 'recharts';
import { Crosshair, Grid3x3, Trophy, ArrowRight } from 'lucide-react';
import { COMPANIES, SERVICES, topService } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Meter, Panel, PriorityBadge, ScoreRing, ViewHeader, chf, cx } from '../components/ui';
import { AXIS, GRID, TOOLTIP } from '../components/charts';

export default function OpportunityEngine() {
  const { openDossier, go } = useStore();
  const ranked = useMemo(() => [...COMPANIES].filter((c) => c.stage !== 'Perdida' && c.stage !== 'Ganada').sort((a, b) => b.score - a.score), []);
  const [sel, setSel] = useState(ranked[0].id);
  const c = ranked.find((x) => x.id === sel)!;

  // Matriz problema × servicio: suma de severidades ponderadas por confianza.
  const problems = useMemo(() => {
    const m = new Map<string, Record<string, number>>();
    COMPANIES.forEach((co) => co.pains.forEach((p) => {
      const row = m.get(p.problem) ?? {};
      row[p.service] = (row[p.service] ?? 0) + p.severity * (p.confidence / 100);
      m.set(p.problem, row);
    }));
    return [...m.entries()].map(([problem, row]) => ({ problem, row, total: Object.values(row).reduce((a, b) => a + b, 0) })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, []);
  const maxCell = Math.max(...problems.flatMap((p) => Object.values(p.row)));
  const usedServices = SERVICES.filter((s) => problems.some((p) => p.row[s]));

  const compat = Math.min(99, Math.round(c.pains.filter((p) => p.service === topService(c)).reduce((a, p) => a + p.confidence, 0) / 1.6 + 30));
  const scatter = ranked.map((x) => ({ id: x.id, name: x.name, x: x.difficulty, y: x.deal + x.mrr * 12, z: x.impact, p: x.priority }));

  return (
    <div>
      <ViewHeader title="Oportunidades" subtitle="Une cada problema detectado con el servicio de JPA LABS que lo resuelve y ordena las empresas por puntuación, valor, urgencia y esfuerzo." />
      <div className="mb-5"><DemoNote>Valores orientativos calculados a partir de los datos demo ficticios.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Panel title="Ranking de oportunidades · pulsa una para ver el detalle" icon={Trophy} bodyClass="p-0">
          <div className="max-h-[520px] overflow-y-auto">
            {ranked.map((x, i) => (
              <button key={x.id} onClick={() => setSel(x.id)} className={cx('flex w-full items-center gap-3 border-b border-line-soft px-4 py-2.5 text-left transition-colors', sel === x.id ? 'bg-blue/[0.09]' : 'hover:bg-white/[0.02]')}>
                <span className={cx('num w-6 text-[12px]', i < 3 ? 'text-cyan' : 'text-dim')}>{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] text-fg">{x.name}</span>
                  <span className="block truncate text-[11px] text-muted">{topService(x)}</span>
                </span>
                <span className="hidden w-[130px] sm:block">
                  <span className="relative block h-[5px] bg-line"><motion.span initial={{ width: 0 }} animate={{ width: `${x.score}%` }} transition={{ duration: 0.7, delay: i * 0.03 }} className={cx('absolute inset-y-0 left-0', x.score >= 82 ? 'bg-green' : x.score >= 70 ? 'bg-cyan' : 'bg-blue')} /></span>
                </span>
                <span className="num w-7 text-right text-[13px] text-fg">{x.score}</span>
                <span className="num hidden w-[84px] text-right text-[11.5px] text-muted md:block">{chf(x.deal)}</span>
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Oportunidad seleccionada" icon={Crosshair} actions={<PriorityBadge p={c.priority} />}>
            <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
              <ScoreRing value={c.score} size={120} label="PUNTOS /100" />
              <div>
                <div className="label">Empresa</div>
                <div className="text-[19px] font-semibold tracking-tight text-fg">{c.name}</div>
                <div className="mt-3 grid gap-2 text-[12.5px] sm:grid-cols-2">
                  <div><div className="label mb-0.5">Problema principal</div><div className="text-fg">{c.pains[0].problem}</div></div>
                  <div><div className="label mb-0.5">Solución recomendada</div><div className="text-cyan">{c.pains[0].solution}</div></div>
                  <div><div className="label mb-0.5">Valor del proyecto (est.)</div><div className="num text-fg">{chf(c.deal)}</div></div>
                  <div><div className="label mb-0.5">Cuota mensual (est.)</div><div className="num text-fg">{chf(c.mrr)} / mes</div></div>
                </div>
              </div>
            </div>
            <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Meter label="Encaje con tus servicios" value={compat} tone="green" />
              <Meter label="Urgencia" value={c.urgency} tone="amber" />
              <Meter label="Impacto esperado" value={c.impact} tone="cyan" />
              <Meter label="Dificultad de venta" value={c.difficulty} tone="red" />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Btn variant="outline" onClick={() => openDossier(c.id)}>Abrir ficha</Btn>
              <Btn variant="primary" icon={ArrowRight} onClick={() => go('sales', c.id)}>Preparar estrategia de venta</Btn>
            </div>
          </Panel>

          <Panel title="Valor vs. esfuerzo" icon={Crosshair} actions={<span className="font-mono text-[10px] text-muted">TAMAÑO = IMPACTO</span>}>
            <div className="h-[230px]">
              <ResponsiveContainer>
                <ScatterChart margin={{ left: 4, right: 12, top: 8, bottom: 4 }}>
                  <CartesianGrid {...GRID} vertical />
                  <XAxis type="number" dataKey="x" name="Dificultad" domain={[20, 70]} {...AXIS} label={{ value: 'DIFICULTAD DE VENTA →', position: 'insideBottomRight', offset: -2, fill: '#5B6878', fontSize: 9.5 }} />
                  <YAxis type="number" dataKey="y" name="Valor" {...AXIS} width={52} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <ZAxis type="number" dataKey="z" range={[40, 260]} />
                  <Tooltip {...TOOLTIP} formatter={(v, n) => (n === 'Valor' ? chf(Number(v)) : v)} labelFormatter={() => ''} />
                  <Scatter data={scatter} onClick={(d) => setSel((d as unknown as { id: string }).id)}>
                    {scatter.map((s) => <Cell key={s.id} fill={s.id === sel ? '#18D69B' : s.p === 'ALTA' ? '#00D9FF' : '#168BFF'} fillOpacity={s.id === sel ? 0.95 : 0.55} stroke={s.id === sel ? '#18D69B' : 'none'} cursor="pointer" />)}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-dim">Arriba a la izquierda = mucho valor el primer año y más fácil de ganar. Pulsa una burbuja para seleccionarla.</p>
          </Panel>
        </div>
      </div>

      <Panel title="Matriz problema → servicio" icon={Grid3x3} className="mt-5" bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-[12px]">
            <thead>
              <tr className="border-b border-line">
                <th className="label px-4 py-2.5 text-left font-normal">Problema detectado</th>
                {usedServices.map((s) => <th key={s} className="label px-2 py-2.5 text-center font-normal">{s}</th>)}
              </tr>
            </thead>
            <tbody>
              {problems.map((p) => (
                <tr key={p.problem} className="border-b border-line-soft">
                  <td className="px-4 py-2 text-fg">{p.problem}</td>
                  {usedServices.map((s) => {
                    const v = p.row[s] ?? 0;
                    return (
                      <td key={s} className="px-2 py-1.5 text-center">
                        {v > 0 ? (
                          <span className="inline-flex h-7 w-full max-w-[90px] items-center justify-center border border-cyan/20 font-mono text-[11px] text-fg" style={{ background: `rgba(0,217,255,${0.06 + (v / maxCell) * 0.45})` }}>{v.toFixed(1)}</span>
                        ) : <span className="text-line">·</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 text-[11px] text-dim">
          <Badge tone="cyan">Intensidad</Badge> = suma de gravedad × confianza en todas las empresas seguidas. Cuanto más intenso, más demanda de ese servicio.
        </div>
      </Panel>
    </div>
  );
}
