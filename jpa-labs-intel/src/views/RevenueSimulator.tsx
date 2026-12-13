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
      return { m: `Mes ${i + 1}`, project: Math.round(project), recurring: Math.round(recurring), total: Math.round(project + recurring), active };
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
    { k: 'Empresas contactadas', v: contacted },
    { k: 'Cualificadas', v: (contacted * qual) / 100 },
    { k: 'Reuniones', v: (contacted * qual * meet) / 1e4 },
    { k: 'Clientes nuevos', v: clientsPerMonth },
  ];

  return (
    <div>
      <ViewHeader title="Simulador de ingresos" subtitle="Calcula cuánto puedes facturar: cambia cualquier valor y todas las cifras se actualizan al momento." />
      <div className="mb-5"><DemoNote>Es una herramienta de planificación, no una previsión. Los porcentajes son supuestos tuyos: compáralos con tus datos reales cuando los tengas.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Panel title="Tus números · por mes" icon={Calculator}>
          <div className="space-y-4">
            <Slider label="Empresas contactadas al mes" value={contacted} set={setContacted} min={10} max={400} step={10} />
            <Slider label="% que encaja (cualificadas)" value={qual} set={setQual} min={5} max={60} fmt={(v) => `${v}%`} />
            <Slider label="% que acepta una reunión" value={meet} set={setMeet} min={5} max={80} fmt={(v) => `${v}%`} />
            <Slider label="% de reuniones que firman" value={close} set={setClose} min={5} max={70} fmt={(v) => `${v}%`} />
            <Slider label="Precio medio del proyecto (pago único)" value={deal} set={setDeal} min={500} max={30000} step={250} fmt={(v) => chf(v)} />
            <Slider label="Cuota mensual por cliente" value={mrr} set={setMrr} min={0} max={4000} step={50} fmt={(v) => chf(v)} />
            <Slider label="% de clientes que se van cada mes" value={churn} set={setChurn} min={0} max={15} fmt={(v) => `${v}%`} />
            <Slider label="Tu objetivo de facturación mensual" value={goal} set={setGoal} min={5000} max={60000} step={1000} fmt={(v) => chf(v)} />
          </div>
        </Panel>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Clientes nuevos / mes', clientsPerMonth.toFixed(1), 'text-fg'],
              ['Clientes activos · mes 12', last.active.toFixed(1), 'text-fg'],
              ['Ingreso mensual fijo · mes 12', chfK(last.recurring), 'text-green'],
              ['Facturación · 12 meses', chfK(annual), 'text-cyan'],
            ].map(([k, v, cls]) => (
              <div key={k} className="border border-line bg-surface/70 px-4 py-3">
                <div className="label">{k}</div>
                <div className={cx('num mt-1.5 text-[24px] leading-none', cls)}>{v}</div>
              </div>
            ))}
          </div>

          <Panel title="Facturación mensual · proyectos + cuotas" icon={TrendingUp} actions={<span className={cx('font-mono text-[10.5px]', goalMonth >= 0 ? 'text-green' : 'text-amber')}>{goalMonth >= 0 ? `OBJETIVO ALCANZADO EN EL MES ${goalMonth + 1}` : 'OBJETIVO NO ALCANZADO EN 12 MESES'}</span>}>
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
                  <ReferenceLine y={goal} stroke="#F5B544" strokeDasharray="4 4" label={{ value: `OBJETIVO ${chfK(goal)}`, fill: '#F5B544', fontSize: 10, position: 'insideTopLeft' }} />
                  <Area type="monotone" dataKey="recurring" stackId="1" name="Cuotas mensuales" stroke="#18D69B" fill="url(#rR)" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="project" stackId="1" name="Proyectos" stroke="#168BFF" fill="url(#rP)" strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title="Embudo mensual" icon={Layers}>
              <div className="space-y-2">
                {funnel.map((f, i) => (
                  <div key={f.k}>
                    <div className="mb-1 flex justify-between text-[12px]"><span className="text-muted">{f.k}</span><span className="num text-fg">{f.v < 10 ? f.v.toFixed(1) : Math.round(f.v)}</span></div>
                    <div className="h-[18px] bg-line/50"><div className="h-full" style={{ width: `${Math.max(2, (f.v / contacted) * 100)}%`, background: COLORS[i] }} /></div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Facturación por sector" icon={PieIcon}>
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
            <Panel title="Facturación por servicio" icon={Layers}>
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
