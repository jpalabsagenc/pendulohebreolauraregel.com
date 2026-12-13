import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Building, Briefcase, Rocket, Banknote, Cpu, RefreshCw, MapPinned, type LucideIcon } from 'lucide-react';
import { SIGNALS, byId, type SignalType } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, Select, ViewHeader, cx } from '../components/ui';
import { AXIS, GRID, TOOLTIP } from '../components/charts';

const ICON: Record<SignalType, LucideIcon> = {
  'Expansión': Building, 'Nueva sede': MapPinned, 'Contratando': Briefcase, 'Nuevo servicio': Rocket,
  'Financiación': Banknote, 'Cambio tecnológico': Cpu, 'Transformación digital': RefreshCw,
};

export default function BuyingSignals() {
  const { openDossier, go } = useStore();
  const [type, setType] = useState('Todos los tipos');
  const [min, setMin] = useState(0);
  const [sort, setSort] = useState<'relevance' | 'date'>('relevance');
  const MIN_OPTS = ['Cualquier relevancia', 'Relevancia ≥ 70', 'Relevancia ≥ 80', 'Relevancia ≥ 90'];
  const SORT_OPTS = ['Más relevantes', 'Más recientes'];
  const list = useMemo(
    () => SIGNALS.filter((s) => (type === 'Todos los tipos' || s.type === type) && s.relevance >= min).sort((a, b) => (sort === 'relevance' ? b.relevance - a.relevance : b.date.localeCompare(a.date))),
    [type, min, sort],
  );
  const byType = useMemo(() => {
    const m: Record<string, number> = {};
    SIGNALS.forEach((s) => (m[s.type] = (m[s.type] ?? 0) + 1));
    return Object.entries(m).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  }, []);

  return (
    <div>
      <ViewHeader title="Señales de compra" subtitle="Hechos que indican que una empresa va a necesitar ayuda pronto: expansión, contrataciones, lanzamientos, financiación y cambios tecnológicos." actions={<Btn variant="outline" icon={Activity} onClick={() => go('agents')}>Estado del agente de señales</Btn>} />
      <div className="mb-5"><DemoNote>Todas las señales y fuentes son simuladas. En la versión real cada señal enlazaría a su fuente pública original.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel
          title={`Señales · ${list.length}`}
          icon={Activity}
          actions={
            <div className="flex flex-wrap gap-2">
              <Select value={type} onChange={setType} options={['Todos los tipos', ...Object.keys(ICON)]} className="h-7 w-48! text-[11.5px]" />
              <Select value={MIN_OPTS[[0, 70, 80, 90].indexOf(min)]} onChange={(v) => setMin([0, 70, 80, 90][MIN_OPTS.indexOf(v)])} options={MIN_OPTS} className="h-7 w-44! text-[11.5px]" />
              <Select value={SORT_OPTS[sort === 'relevance' ? 0 : 1]} onChange={(v) => setSort(v === SORT_OPTS[0] ? 'relevance' : 'date')} options={SORT_OPTS} className="h-7 w-36! text-[11.5px]" />
            </div>
          }
          bodyClass="p-0"
        >
          {list.map((s, i) => {
            const c = byId(s.company);
            const Icon = ICON[s.type];
            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 border-b border-line-soft px-4 py-3 hover:bg-white/[0.02]">
                <div className="flex h-9 w-9 items-center justify-center border border-line bg-ink/60"><Icon size={15} className="text-cyan" strokeWidth={1.6} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => openDossier(c.id)} className="text-[13px] font-medium text-fg hover:text-cyan">{c.name}</button>
                    <Badge tone="blue">{s.type}</Badge>
                    <span className="num text-[11px] text-dim">{s.date}</span>
                  </div>
                  <div className="mt-1 text-[12px] text-muted">{s.evidence}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                    <span><span className="text-dim">Posible necesidad · </span><span className="text-fg">{s.need}</span></span>
                    <span><span className="text-dim">Servicio · </span><span className="text-green">{s.service}</span></span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={cx('num text-[18px]', s.relevance >= 85 ? 'text-green' : s.relevance >= 75 ? 'text-cyan' : 'text-fg')}>{s.relevance}</span>
                  <span className="label">Relevancia</span>
                  <Btn variant="ghost" className="px-1.5 py-0.5 text-[11px]" onClick={() => go('sales', c.id)}>Actuar →</Btn>
                </div>
              </motion.div>
            );
          })}
          {list.length === 0 && <div className="px-4 py-10 text-center text-[12.5px] text-muted">Ninguna señal coincide con estos filtros.</div>}
        </Panel>

        <div className="space-y-5">
          <Panel title="Señales por tipo">
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart data={byType} layout="vertical" margin={{ left: 0, right: 10 }}>
                  <CartesianGrid {...GRID} horizontal={false} vertical />
                  <XAxis type="number" {...AXIS} allowDecimals={false} />
                  <YAxis type="category" dataKey="k" {...AXIS} width={124} />
                  <Tooltip {...TOOLTIP} />
                  <Bar dataKey="v" name="Señales" barSize={8}>{byType.map((b, i) => <Cell key={b.k} fill={i === 0 ? '#00D9FF' : '#2A4A6B'} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="Por qué importan las señales">
            <p className="text-[12.5px] leading-relaxed text-muted">Una empresa que abre una sede, contrata o cambia de sistemas tiene un motivo para comprar <span className="text-fg">ahora</span>. El agente puntúa cada señal según lo claro que indique un servicio de JPA LABS, para que contactes cuando la necesidad está reciente.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
