import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, BrainCircuit, Globe, Radar, Sparkles, TrendingUp, Zap, Building2, Target, Briefcase, CalendarCheck, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ACTIVITY_TEMPLATES, COMPANIES, KPIS, OPPORTUNITY_TREND, SERVICES, topService } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, Panel, PriorityBadge, ScoreBar, Sparkline, chfK, cx } from '../components/ui';
import { EuropeMap } from '../components/EuropeMap';
import { AXIS, GRID, TOOLTIP } from '../components/charts';

function useCount(target: number, ms = 1200) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function Kpi({ label, value, delta, icon: Icon, spark, money }: { label: string; value: number; delta: string; icon: LucideIcon; spark: number[]; money?: boolean }) {
  const v = useCount(value);
  return (
    <div className="relative border border-line bg-surface/70 px-4 py-3.5">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <Icon size={13} strokeWidth={1.6} className="text-dim" />
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="num text-[26px] font-medium leading-none tracking-tight text-fg">{money ? chfK(v) : v.toLocaleString('de-CH')}</span>
        <Sparkline data={spark} w={64} h={22} color={money ? '#18D69B' : '#00D9FF'} />
      </div>
      <div className="mt-2 font-mono text-[10.5px] text-green">{delta} <span className="text-dim">vs last 30d</span></div>
    </div>
  );
}

const BRIEF =
  'Good morning. 37 new companies matching your ideal customer profile have been discovered overnight. 12 show strong automation opportunities. Mobility and healthcare lead the signal volume. 5 companies should be prioritised today.';

function Briefing() {
  const { openDossier, go } = useStore();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= BRIEF.length) return;
    const t = setTimeout(() => setN((x) => x + 2), 14);
    return () => clearTimeout(t);
  }, [n]);
  const top = useMemo(() => [...COMPANIES].filter((c) => !['Won', 'Lost'].includes(c.stage)).sort((a, b) => b.score - a.score).slice(0, 5), []);
  return (
    <Panel title="AI Intelligence Briefing" icon={BrainCircuit} actions={<Badge tone="cyan">08:00 · Daily</Badge>} className="h-full">
      <div className="flex gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-cyan/40 bg-cyan/10">
          <Sparkles size={13} className="text-cyan" />
        </div>
        <p className="min-h-[88px] text-[13.5px] leading-relaxed text-fg">
          {BRIEF.slice(0, n)}
          {n < BRIEF.length && <span className="blink ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-cyan" />}
        </p>
      </div>
      <div className="label mb-2 mt-4">Prioritise today</div>
      <div className="divide-y divide-line-soft border border-line-soft">
        {top.map((c, i) => (
          <button key={c.id} onClick={() => openDossier(c.id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-blue/[0.06]">
            <span className="num w-4 text-[11px] text-dim">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] text-fg">{c.name}</span>
              <span className="block truncate text-[11px] text-muted">{c.pains[0].problem}</span>
            </span>
            <PriorityBadge p={c.priority} />
            <ScoreBar value={c.score} width="w-12" />
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Btn variant="outline" icon={Radar} onClick={() => go('niche')}>Run new scan</Btn>
        <Btn variant="ghost" icon={Target} onClick={() => go('opportunity')}>Opportunity ranking</Btn>
      </div>
    </Panel>
  );
}

const KIND_TONE = { discovered: 'bg-blue', opportunity: 'bg-green', analysis: 'bg-cyan', signal: 'bg-amber', proposal: 'bg-fg' } as const;

function Feed() {
  const { openDossier } = useStore();
  const make = (i: number) => {
    const c = COMPANIES[(i * 7) % COMPANIES.length];
    const t = ACTIVITY_TEMPLATES[i % ACTIVITY_TEMPLATES.length];
    return { id: i, kind: t.kind, text: t.text(c), cid: c.id, ago: i };
  };
  const [items, setItems] = useState(() => Array.from({ length: 9 }, (_, i) => make(i + 1)).map((x, i) => ({ ...x, ago: (i + 1) * 4 })));
  const [seq, setSeq] = useState(100);
  useEffect(() => {
    const t = setInterval(() => {
      setSeq((s) => s + 1);
      setItems((it) => [{ ...make(seq), ago: 0 }, ...it.map((x) => ({ ...x, ago: x.ago + 1 }))].slice(0, 12));
    }, 5200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);
  return (
    <Panel title="Activity feed" icon={Activity} actions={<span className="flex items-center gap-1.5 font-mono text-[10px] text-green"><span className="blink h-1.5 w-1.5 rounded-full bg-green" /> LIVE · SIMULATED</span>} className="h-full" bodyClass="p-0">
      <div className="max-h-[392px] overflow-hidden">
        <AnimatePresence initial={false}>
          {items.map((x) => (
            <motion.button
              layout
              key={x.id}
              initial={{ opacity: 0, height: 0, backgroundColor: 'rgba(0,217,255,0.10)' }}
              animate={{ opacity: 1, height: 'auto', backgroundColor: 'rgba(0,0,0,0)' }}
              transition={{ duration: 0.5 }}
              onClick={() => openDossier(x.cid)}
              className="flex w-full items-start gap-3 border-b border-line-soft px-4 py-2.5 text-left hover:bg-white/[0.02]"
            >
              <span className={cx('mt-1.5 h-1.5 w-1.5 shrink-0', KIND_TONE[x.kind])} />
              <span className="flex-1 text-[12.5px] text-fg/90">{x.text}</span>
              <span className="num shrink-0 text-[10.5px] text-dim">{x.ago === 0 ? 'now' : `${x.ago}m`}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </Panel>
  );
}

export default function CommandCenter() {
  const sector = useMemo(() => {
    const m: Record<string, number> = {};
    COMPANIES.forEach((c) => (m[c.industry] = (m[c.industry] ?? 0) + Math.round(c.score / 6)));
    return Object.entries(m).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  }, []);
  const geo = useMemo(() => {
    const m: Record<string, number> = {};
    COMPANIES.forEach((c) => (m[c.country] = (m[c.country] ?? 0) + 1));
    const total = COMPANIES.length;
    return Object.entries(m).map(([k, v]) => ({ k, v, pct: Math.round((v / total) * 100) })).sort((a, b) => b.v - a.v);
  }, []);
  const services = useMemo(() => {
    const m: Record<string, number> = Object.fromEntries(SERVICES.map((s) => [s, 0]));
    COMPANIES.forEach((c) => c.pains.forEach((p) => (m[p.service] += p.severity)));
    COMPANIES.forEach((c) => (m[topService(c)] += 3));
    return Object.entries(m).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v).slice(0, 7);
  }, []);
  const maxSvc = services[0].v;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="label mb-1.5 flex items-center gap-2 text-cyan"><span className="text-dim">01</span><span className="h-px w-6 bg-cyan/50" /><span>Command Center</span></div>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em] text-fg">Your next client is already out there. <span className="text-cyan">Find them.</span></h1>
          <p className="mt-1 text-[13.5px] text-muted">We don’t search for customers. We discover businesses that need us.</p>
        </div>
        <div className="flex items-center gap-3 border border-line bg-surface/60 px-3 py-2 font-mono text-[10.5px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-green shadow-[0_0_6px_#18D69B]" /> ALL SYSTEMS NOMINAL</span>
          <span className="text-line">|</span>
          <span>LAST SCAN 07:42</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
        <Kpi label="Companies analysed" value={KPIS.analyzed} delta="+412" icon={Building2} spark={OPPORTUNITY_TREND.map((d) => d.discovered)} />
        <Kpi label="Qualified opportunities" value={KPIS.qualified} delta="+86" icon={Target} spark={OPPORTUNITY_TREND.map((d) => d.qualified)} />
        <Kpi label="High priority leads" value={KPIS.highPriority} delta="+12" icon={Zap} spark={[3, 5, 4, 7, 6, 9, 8, 11, 10, 12]} />
        <Kpi label="Active deals" value={KPIS.activeDeals} delta="+4" icon={Briefcase} spark={[4, 5, 5, 7, 8, 8, 10, 11, 13, 14]} />
        <Kpi label="Est. pipeline value" value={KPIS.pipeline} delta="+18%" icon={Wallet} spark={[12, 14, 15, 18, 21, 22, 26, 28, 31, 34]} money />
        <Kpi label="Meetings generated" value={KPIS.meetings} delta="+6" icon={CalendarCheck} spark={[2, 3, 3, 5, 4, 6, 7, 6, 8, 9]} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_minmax(0,1fr)]">
        <Panel title="Opportunity map · Europe" icon={Globe} actions={<Badge tone="green">{COMPANIES.length} tracked</Badge>} bodyClass="p-2">
          <EuropeMap height={392} />
        </Panel>
        <Briefing />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_minmax(0,1fr)]">
        <Panel title="Opportunity evolution · 2026" icon={TrendingUp} actions={<span className="font-mono text-[10px] text-muted">DISCOVERED · QUALIFIED</span>}>
          <div className="h-[300px]">
            <ResponsiveContainer>
              <AreaChart data={OPPORTUNITY_TREND} margin={{ left: -18, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#168BFF" stopOpacity={0.35} /><stop offset="100%" stopColor="#168BFF" stopOpacity={0} /></linearGradient>
                  <linearGradient id="gQ" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#18D69B" stopOpacity={0.4} /><stop offset="100%" stopColor="#18D69B" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="m" {...AXIS} />
                <YAxis {...AXIS} />
                <Tooltip {...TOOLTIP} />
                <Area type="monotone" dataKey="discovered" name="Discovered" stroke="#168BFF" strokeWidth={1.5} fill="url(#gD)" />
                <Area type="monotone" dataKey="qualified" name="Qualified" stroke="#18D69B" strokeWidth={1.5} fill="url(#gQ)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Feed />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Leads by sector" icon={Building2}>
          <div className="h-[230px]">
            <ResponsiveContainer>
              <BarChart data={sector} layout="vertical" margin={{ left: 0, right: 16 }}>
                <CartesianGrid {...GRID} horizontal={false} vertical />
                <XAxis type="number" {...AXIS} />
                <YAxis type="category" dataKey="k" {...AXIS} width={128} />
                <Tooltip {...TOOLTIP} />
                <Bar dataKey="v" name="Leads" barSize={9}>
                  {sector.map((s, i) => <Cell key={s.k} fill={i === 0 ? '#00D9FF' : '#2A4A6B'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Geographic distribution" icon={Globe}>
          <div className="space-y-3 pt-1">
            {geo.map((g, i) => (
              <div key={g.k}>
                <div className="mb-1 flex justify-between text-[12px]"><span className="text-fg">{g.k}</span><span className="num text-muted">{g.v} · {g.pct}%</span></div>
                <div className="h-[6px] bg-line"><motion.div initial={{ width: 0 }} animate={{ width: `${g.pct}%` }} transition={{ duration: 0.9, delay: i * 0.08 }} className={cx('h-full', i === 0 ? 'bg-cyan' : 'bg-blue/70')} /></div>
              </div>
            ))}
            <p className="pt-1 text-[11px] text-dim">Switzerland is the home market; Spain is tracked for phase 2.</p>
          </div>
        </Panel>
        <Panel title="Most demanded services" icon={Sparkles}>
          <div className="space-y-2.5 pt-1">
            {services.map((s, i) => (
              <div key={s.k} className="flex items-center gap-3">
                <span className="w-[150px] shrink-0 truncate text-[12px] text-fg">{s.k}</span>
                <div className="h-[6px] flex-1 bg-line"><motion.div initial={{ width: 0 }} animate={{ width: `${(s.v / maxSvc) * 100}%` }} transition={{ duration: 0.9, delay: i * 0.06 }} className={i === 0 ? 'h-full bg-green' : 'h-full bg-blue/70'} /></div>
                <span className="num w-7 text-right text-[11px] text-muted">{s.v}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
