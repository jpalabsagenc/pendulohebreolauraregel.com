import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Building, Briefcase, Rocket, Banknote, Cpu, RefreshCw, MapPinned, type LucideIcon } from 'lucide-react';
import { SIGNALS, byId, type SignalType } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, Select, ViewHeader, cx } from '../components/ui';
import { AXIS, GRID, TOOLTIP } from '../components/charts';

const ICON: Record<SignalType, LucideIcon> = {
  'Company expansion': Building, 'New office opening': MapPinned, 'Hiring activity': Briefcase, 'New service launch': Rocket,
  'Funding announcement': Banknote, 'Technology change': Cpu, 'Digital transformation': RefreshCw,
};

export default function BuyingSignals() {
  const { openDossier, go } = useStore();
  const [type, setType] = useState('All');
  const [min, setMin] = useState(0);
  const [sort, setSort] = useState<'relevance' | 'date'>('relevance');
  const list = useMemo(
    () => SIGNALS.filter((s) => (type === 'All' || s.type === type) && s.relevance >= min).sort((a, b) => (sort === 'relevance' ? b.relevance - a.relevance : b.date.localeCompare(a.date))),
    [type, min, sort],
  );
  const byType = useMemo(() => {
    const m: Record<string, number> = {};
    SIGNALS.forEach((s) => (m[s.type] = (m[s.type] ?? 0) + 1));
    return Object.entries(m).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  }, []);

  return (
    <div>
      <ViewHeader code="07" title="Buying Signals" subtitle="Events that suggest a company is about to need help: expansion, hiring, launches, funding and technology changes." actions={<Btn variant="outline" icon={Activity} onClick={() => go('agents')}>Signal agent status</Btn>} />
      <div className="mb-5"><DemoNote>Every signal and source here is simulated. In production each signal links to its original public source.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel
          title={`Signal ranking · ${list.length}`}
          icon={Activity}
          actions={
            <div className="flex flex-wrap gap-2">
              <Select value={type} onChange={setType} options={['All', ...Object.keys(ICON)]} className="h-7 w-48! text-[11.5px]" />
              <Select value={String(min)} onChange={(v) => setMin(+v)} options={['0', '70', '80', '90']} className="h-7 w-20! text-[11.5px]" />
              <Select value={sort} onChange={(v) => setSort(v as 'relevance' | 'date')} options={['relevance', 'date']} className="h-7 w-28! text-[11.5px]" />
            </div>
          }
          bodyClass="p-0"
        >
          {list.map((s, i) => {
            const c = byId(s.company);
            const Icon = ICON[s.type];
            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="grid grid-cols-[auto_1fr_auto] gap-4 border-b border-line-soft px-4 py-3 hover:bg-white/[0.02]">
                <div className="flex h-9 w-9 items-center justify-center border border-line bg-ink/60"><Icon size={15} className="text-cyan" strokeWidth={1.6} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => openDossier(c.id)} className="text-[13px] font-medium text-fg hover:text-cyan">{c.name}</button>
                    <Badge tone="blue">{s.type}</Badge>
                    <span className="num text-[11px] text-dim">{s.date}</span>
                  </div>
                  <div className="mt-1 text-[12px] text-muted">{s.evidence}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                    <span><span className="text-dim">Possible need · </span><span className="text-fg">{s.need}</span></span>
                    <span><span className="text-dim">Service · </span><span className="text-green">{s.service}</span></span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={cx('num text-[18px]', s.relevance >= 85 ? 'text-green' : s.relevance >= 75 ? 'text-cyan' : 'text-fg')}>{s.relevance}</span>
                  <span className="label">Relevance</span>
                  <Btn variant="ghost" className="px-1.5 py-0.5 text-[11px]" onClick={() => go('sales', c.id)}>Act →</Btn>
                </div>
              </motion.div>
            );
          })}
          {list.length === 0 && <div className="px-4 py-10 text-center text-[12.5px] text-muted">No signals match these filters.</div>}
        </Panel>

        <div className="space-y-5">
          <Panel title="Signals by type">
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart data={byType} layout="vertical" margin={{ left: 0, right: 10 }}>
                  <CartesianGrid {...GRID} horizontal={false} vertical />
                  <XAxis type="number" {...AXIS} allowDecimals={false} />
                  <YAxis type="category" dataKey="k" {...AXIS} width={124} />
                  <Tooltip {...TOOLTIP} />
                  <Bar dataKey="v" name="Signals" barSize={8}>{byType.map((b, i) => <Cell key={b.k} fill={i === 0 ? '#00D9FF' : '#2A4A6B'} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="Why signals matter">
            <p className="text-[12.5px] leading-relaxed text-muted">A company that is opening a location, hiring or changing systems has a reason to buy <span className="text-fg">now</span>. The agent ranks each signal by how strongly it points to a service JPA LABS offers, so outreach happens while the need is fresh.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
