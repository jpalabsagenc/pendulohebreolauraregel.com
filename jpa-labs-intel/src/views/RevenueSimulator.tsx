import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import { Calculator, TrendingUp, PieChart as PieIcon, Layers } from 'lucide-react';
import { COMPANIES, topService } from '../data/demo';
import { DemoNote, Panel, ViewHeader, chf, chfK, cx } from '../components/ui';
import { AXIS, COLORS, GRID, TOOLTIP } from '../components/charts';

function Slider({ label, value, set, min, max, step = 1, fmt = (v: number) => String(v) }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; fmt?: (v: number) => string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[12px] text-muted">{label}</span>
        <span className="num border border-line bg-ink/60 px-1.5 py-0.5 text-[12px] text-cyan">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="w-full accent-cyan" />
    </div>
  );
}

export default function RevenueSimulator() {
  const [contacted, setContacted] = useState(120);
  const [qual, setQual] = useState(25);
  const [meet, setMeet] = useState(35);
  const [close, setClose] = useState(30);
  const [deal, setDeal] = useState(6500);
  const [mrr, setMrr] = useState(1200);
  const [churn, setChurn] = useState(4);
  const [goal, setGoal] = useState(15000);

  const clientsPerMonth = (contacted * qual * meet * close) / 1e6;
  const months = useMemo(() => {
    let active = 0;
    return Array.from({ length: 12 }, (_, i) => {
      active = active * (1 - churn / 100) + clientsPerMonth;
      const project = clientsPerMonth * deal;
      const recurring = active * mrr;
      return { m: `M${i + 1}`, project: Math.round(project), recurring: Math.round(recurring), total: Math.round(project + recurring), active };
    });
  }, [clientsPerMonth, deal, mrr, churn]);
  const annual = months.reduce((a, m) => a + m.total, 0);
  const last = months[11];
  const goalMonth = months.findIndex((m) => m.total >= goal);

  const byIndustry = useMemo(() => {
    const m: Record<string, number> = {};
    COMPANIES.forEach((c) => (m[c.industry] = (m[c.industry] ?? 0) + c.score));
    const tot = Object.values(m).reduce((a, b) => a + b, 0);
    return Object.entries(m).map(([k, v]) => ({ k, v: Math.round((annual * v) / tot) })).sort((a, b) => b.v - a.v);
  }, [annual]);
  const byService = useMemo(() => {
    const m: Record<string, number> = {};
    COMPANIES.forEach((c) => (m[topService(c)] = (m[topService(c)] ?? 0) + 1));
    return Object.entries(m).map(([k, v]) => ({ k, v: Math.round((annual * v) / COMPANIES.length) })).sort((a, b) => b.v - a.v);
  }, [annual]);

  const funnel = [
    { k: 'Contacted', v: contacted },
    { k: 'Qualified', v: (contacted * qual) / 100 },
    { k: 'Meetings', v: (contacted * qual * meet) / 1e4 },
    { k: 'Clients', v: clientsPerMonth },
  ];

  return (
    <div>
      <ViewHeader code="11" title="Revenue Simulator" subtitle="Model the outbound engine: change any input and every number updates in real time." />
      <div className="mb-5"><DemoNote>A planning model, not a forecast. Conversion rates are assumptions you set; validate them with real pipeline data.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Panel title="Inputs · per month" icon={Calculator}>
          <div className="space-y-4">
            <Slider label="Companies contacted" value={contacted} set={setContacted} min={10} max={400} step={10} />
            <Slider label="Lead qualification rate" value={qual} set={setQual} min={5} max={60} fmt={(v) => `${v}%`} />
            <Slider label="Meeting conversion rate" value={meet} set={setMeet} min={5} max={80} fmt={(v) => `${v}%`} />
            <Slider label="Closing rate" value={close} set={setClose} min={5} max={70} fmt={(v) => `${v}%`} />
            <Slider label="Average deal value (one-off)" value={deal} set={setDeal} min={500} max={30000} step={250} fmt={(v) => chf(v)} />
            <Slider label="Monthly recurring per client" value={mrr} set={setMrr} min={0} max={4000} step={50} fmt={(v) => chf(v)} />
            <Slider label="Monthly churn" value={churn} set={setChurn} min={0} max={15} fmt={(v) => `${v}%`} />
            <Slider label="Monthly revenue goal" value={goal} set={setGoal} min={5000} max={60000} step={1000} fmt={(v) => chf(v)} />
          </div>
        </Panel>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Estimated clients / month', clientsPerMonth.toFixed(1), 'text-fg'],
              ['Active clients · month 12', last.active.toFixed(1), 'text-fg'],
              ['MRR · month 12', chfK(last.recurring), 'text-green'],
              ['Revenue · 12 months', chfK(annual), 'text-cyan'],
            ].map(([k, v, cls]) => (
              <div key={k} className="border border-line bg-surface/70 px-4 py-3">
                <div className="label">{k}</div>
                <div className={cx('num mt-1.5 text-[24px] leading-none', cls)}>{v}</div>
              </div>
            ))}
          </div>

          <Panel title="Monthly revenue · project + recurring" icon={TrendingUp} actions={<span className={cx('font-mono text-[10.5px]', goalMonth >= 0 ? 'text-green' : 'text-amber')}>{goalMonth >= 0 ? `GOAL REACHED IN MONTH ${goalMonth + 1}` : 'GOAL NOT REACHED IN 12 MONTHS'}</span>}>
            <div className="h-[290px]">
              <ResponsiveContainer>
                <AreaChart data={months} margin={{ left: 0, right: 12, top: 12 }}>
                  <defs>
                    <linearGradient id="rP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#168BFF" stopOpacity={0.5} /><stop offset="100%" stopColor="#168BFF" stopOpacity={0.05} /></linearGradient>
                    <linearGradient id="rR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#18D69B" stopOpacity={0.55} /><stop offset="100%" stopColor="#18D69B" stopOpacity={0.05} /></linearGradient>
                  </defs>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="m" {...AXIS} />
                  <YAxis {...AXIS} width={56} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip {...TOOLTIP} formatter={(v) => chf(Number(v))} />
                  <ReferenceLine y={goal} stroke="#F5B544" strokeDasharray="4 4" label={{ value: `GOAL ${chfK(goal)}`, fill: '#F5B544', fontSize: 10, position: 'insideTopLeft' }} />
                  <Area type="monotone" dataKey="recurring" stackId="1" name="Recurring" stroke="#18D69B" fill="url(#rR)" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="project" stackId="1" name="Projects" stroke="#168BFF" fill="url(#rP)" strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title="Monthly funnel" icon={Layers}>
              <div className="space-y-2">
                {funnel.map((f, i) => (
                  <div key={f.k}>
                    <div className="mb-1 flex justify-between text-[12px]"><span className="text-muted">{f.k}</span><span className="num text-fg">{f.v < 10 ? f.v.toFixed(1) : Math.round(f.v)}</span></div>
                    <div className="h-[18px] bg-line/50"><div className="h-full" style={{ width: `${Math.max(2, (f.v / contacted) * 100)}%`, background: COLORS[i] }} /></div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Revenue by industry" icon={PieIcon}>
              <div className="flex items-center gap-3">
                <div className="h-[150px] w-[150px] shrink-0">
                  <ResponsiveContainer>
                    <PieChart><Pie data={byIndustry} dataKey="v" nameKey="k" innerRadius={44} outerRadius={70} stroke="#080B10" strokeWidth={2}>{byIndustry.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip {...TOOLTIP} formatter={(v) => chf(Number(v))} /></PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="min-w-0 space-y-1 text-[11px]">
                  {byIndustry.slice(0, 6).map((r, i) => <li key={r.k} className="flex items-center gap-1.5 truncate"><span className="h-2 w-2 shrink-0" style={{ background: COLORS[i] }} /><span className="truncate text-muted">{r.k}</span></li>)}
                </ul>
              </div>
            </Panel>
            <Panel title="Revenue by service" icon={Layers}>
              <div className="space-y-2">
                {byService.map((r, i) => (
                  <div key={r.k} className="flex items-center gap-2 text-[11.5px]">
                    <span className="w-[118px] shrink-0 truncate text-muted">{r.k}</span>
                    <div className="h-[6px] flex-1 bg-line"><div className="h-full" style={{ width: `${(r.v / byService[0].v) * 100}%`, background: COLORS[i % COLORS.length] }} /></div>
                    <span className="num w-[52px] text-right text-fg">{chfK(r.v)}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
