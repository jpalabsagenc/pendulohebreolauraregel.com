import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PolarAngleAxis, PolarGrid, Radar as RRadar, RadarChart, ResponsiveContainer } from 'recharts';
import { ScanSearch, Globe, Building2, Stethoscope, Workflow, Loader2, Bot, FileText, Info } from 'lucide-react';
import { COMPANIES, SERVICES, byId, topService, type Pain } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, CERTAINTY, CertaintyBadge, DemoNote, Panel, PriorityBadge, ScoreRing, ViewHeader, chf, cx, inputCls } from '../components/ui';

const DIAGNOSIS: { label: string; keys: Pain['key'][] }[] = [
  { label: 'Ineficiencias operativas', keys: ['dataSilos', 'supportLoad'] },
  { label: 'Procesos manuales', keys: ['manualBooking', 'manualQuotes'] },
  { label: 'Captación de clientes', keys: ['referralOnly', 'weakSocial', 'staticContent', 'legacySite'] },
  { label: 'Seguimiento comercial', keys: ['noFollowup', 'noCrm'] },
  { label: 'Falta de automatización', keys: ['manualBooking', 'noFollowup', 'manualQuotes', 'dataSilos'] },
  { label: 'Experiencia del cliente', keys: ['slowResponse', 'supportLoad', 'noReviews'] },
];

export default function CompanyScanner() {
  const { focus, setFocus, go, toast } = useStore();
  const [q, setQ] = useState('');
  const [scan, setScan] = useState(0); // 0..100
  const c = byId(focus);

  useEffect(() => {
    setScan(0);
    const t = setInterval(() => setScan((s) => (s >= 100 ? 100 : s + 4)), 40);
    return () => clearInterval(t);
  }, [focus]);

  const suggestions = useMemo(() => {
    const s = q.toLowerCase().trim();
    return s ? COMPANIES.filter((x) => `${x.name} ${x.domain}`.toLowerCase().includes(s)).slice(0, 6) : [];
  }, [q]);

  const radar = [
    { k: 'Web', v: c.presence.website },
    { k: 'Redes', v: c.presence.social },
    { k: 'Reseñas', v: c.presence.reviews },
    { k: 'Madurez', v: c.maturity },
    { k: 'Anuncios', v: c.presence.ads ? 70 : 15 },
  ];
  const main = topService(c);
  const pains = [...c.pains].sort((a, b) => b.severity - a.severity);
  const done = scan >= 100;

  return (
    <div>
      <ViewHeader
        title="Analizar empresa"
        subtitle="Busca una empresa por nombre o web para ver su ficha completa: perfil, diagnóstico, problemas con su prueba y los servicios que encajan."
        actions={
          <>
            <Btn variant="outline" icon={Bot} onClick={() => go('sales', c.id)}>Estrategia de venta</Btn>
            <Btn variant="primary" icon={FileText} onClick={() => go('proposal', c.id)}>Generar propuesta</Btn>
          </>
        }
      />

      <div className="relative mb-5">
        <ScanSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre de la empresa o web, p. ej. alpinedental.demo" className={cx(inputCls, 'h-12 pl-10 text-[14px]')} />
        {suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-[50px] z-20 border border-line bg-surface shadow-2xl">
            {suggestions.map((s) => (
              <button key={s.id} onClick={() => { setFocus(s.id); setQ(''); toast(`Analizando ${s.name}…`); }} className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-blue/10">
                <span><span className="text-[13px] text-fg">{s.name}</span> <span className="ml-2 font-mono text-[11px] text-dim">{s.domain}</span></span>
                <span className="text-[11px] text-muted">{s.city}</span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="label self-center pr-1">O elige una:</span>
          {COMPANIES.slice(0, 10).map((x) => (
            <button key={x.id} onClick={() => setFocus(x.id)} className={cx('border px-2 py-0.5 text-[11px]', x.id === focus ? 'border-cyan/60 text-cyan' : 'border-line text-muted hover:text-fg')}>{x.name}</button>
          ))}
        </div>
      </div>

      {!done && (
        <div className="mb-5 border border-line bg-surface/60 p-4">
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-cyan"><Loader2 size={13} className="animate-spin" /> ANALIZANDO {c.domain.toUpperCase()} · {scan} %</div>
          <div className="h-px bg-line"><div className="h-px bg-cyan shadow-[0_0_8px_#00D9FF]" style={{ width: `${scan}%` }} /></div>
        </div>
      )}

      <motion.div key={focus} initial={{ opacity: 0 }} animate={{ opacity: done ? 1 : 0.35 }} className="space-y-5">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
          <Panel title="Perfil de la empresa" icon={Building2}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight text-fg">{c.name}</h2>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[11.5px] text-cyan"><Globe size={12} /> {c.domain}</div>
              </div>
              <PriorityBadge p={c.priority} />
            </div>
            <dl className="grid grid-cols-[120px_minmax(0,1fr)] gap-y-2 text-[12.5px]">
              <dt className="text-muted">Sector</dt><dd className="text-fg">{c.industry} · {c.sub}</dd>
              <dt className="text-muted">Ubicación</dt><dd className="text-fg">{c.city}, {c.region}, {c.country}</dd>
              <dt className="text-muted">Empleados</dt><dd className="num text-fg">~{c.employees} (estimación)</dd>
              <dt className="text-muted">Modelo de negocio</dt><dd className="text-fg">{c.model}</dd>
              <dt className="text-muted">Qué ofrece</dt><dd className="text-fg">{c.offer}</dd>
              <dt className="text-muted">A quién vende</dt><dd className="text-fg">{c.audience}</dd>
              <dt className="text-muted">Herramientas</dt><dd className="flex flex-wrap gap-1">{c.stack.map((s) => <Badge key={s}>{s}</Badge>)}</dd>
            </dl>
          </Panel>
          <Panel title="Presencia digital" icon={Globe}>
            <div className="h-[230px]">
              <ResponsiveContainer>
                <RadarChart data={radar} outerRadius="72%">
                  <PolarGrid stroke="#202B38" />
                  <PolarAngleAxis dataKey="k" tick={{ fill: '#8A98A9', fontSize: 10.5, fontFamily: 'JetBrains Mono' }} />
                  <RRadar dataKey="v" stroke="#00D9FF" fill="#00D9FF" fillOpacity={0.16} strokeWidth={1.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-dim">Índices de 0 a 100 estimados a partir de su presencia pública (valores demo).</p>
          </Panel>
          <Panel title="Oportunidad" icon={Workflow}>
            <div className="flex flex-col items-center gap-3">
              <ScoreRing value={c.score} size={112} label="OPORTUNIDAD" />
              <div className="w-full space-y-1.5 text-[12.5px]">
                <div className="flex justify-between"><span className="text-muted">Valor del proyecto (est.)</span><span className="num text-fg">{chf(c.deal)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Cuota mensual (est.)</span><span className="num text-fg">{chf(c.mrr)}/mes</span></div>
                <div className="flex justify-between"><span className="text-muted">Urgencia</span><span className="num text-amber">{c.urgency}</span></div>
              </div>
            </div>
          </Panel>
        </div>

        <Panel title="Diagnóstico del negocio" icon={Stethoscope}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DIAGNOSIS.map((d) => {
              const hit = c.pains.filter((p) => d.keys.includes(p.key));
              const sev = hit.reduce((a, p) => Math.max(a, p.severity), 0);
              return (
                <div key={d.label} className={cx('border p-3', hit.length ? 'border-line bg-surface/40' : 'border-line-soft opacity-60')}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[12.5px] font-medium text-fg">{d.label}</span>
                    <span className="font-mono text-[10px] tracking-[0.1em]">
                      {Array.from({ length: 5 }, (_, i) => <span key={i} className={i < sev ? (sev >= 4 ? 'text-red' : 'text-amber') : 'text-line'}>■</span>)}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-muted">{hit.length ? hit.map((p) => p.problem).join(' · ') : 'Nada detectado'}</div>
                  {hit[0] && <div className="mt-2"><CertaintyBadge c={hit[0].certainty} /></div>}
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Problemas detectados" icon={Info} actions={<div className="hidden gap-1.5 sm:flex">{(['verified', 'indication', 'hypothesis'] as const).map((k) => <CertaintyBadge key={k} c={k} />)}</div>} bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-[12.5px]">
              <thead className="border-b border-line bg-ink/40">
                <tr>{['Problema', 'Prueba', 'Impacto en el negocio', 'Gravedad', 'Solución recomendada', 'Confianza'].map((h) => <th key={h} className="label px-3 py-2.5 text-left font-normal">{h}</th>)}</tr>
              </thead>
              <tbody>
                {pains.map((p) => (
                  <tr key={p.key} className="border-b border-line-soft align-top">
                    <td className="px-3 py-3"><div className="text-fg">{p.problem}</div><div className="mt-1"><CertaintyBadge c={p.certainty} /></div></td>
                    <td className="max-w-[220px] px-3 py-3 text-muted">{p.evidence}</td>
                    <td className="max-w-[200px] px-3 py-3 text-muted">{p.impact}</td>
                    <td className="px-3 py-3 font-mono text-[11px]">{Array.from({ length: 5 }, (_, i) => <span key={i} className={i < p.severity ? (p.severity >= 4 ? 'text-red' : 'text-amber') : 'text-line'}>■</span>)}</td>
                    <td className="px-3 py-3 text-cyan">{p.solution}</td>
                    <td className="px-3 py-3"><span className="num text-fg">{p.confidence} %</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3">
            <DemoNote>
              {CERTAINTY.verified.label} = se ha visto directamente; {CERTAINTY.indication.label} = señal clara que hay que confirmar; {CERTAINTY.hypothesis.label} = suposición que debes validar en la llamada. Todos los hallazgos son datos demo ficticios.
            </DemoNote>
          </div>
        </Panel>

        <Panel title="Servicios que encajan" icon={Workflow}>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {SERVICES.map((s) => {
              const fit = c.pains.filter((p) => p.service === s).reduce((a, p) => a + p.severity * 18 * (p.confidence / 100), 0);
              const v = Math.min(99, Math.round(fit + (s === main ? 20 : 0)));
              const primary = s === main;
              return (
                <div key={s} className={cx('border p-3 transition-colors', primary ? 'border-green/60 bg-green/[0.06]' : v > 0 ? 'border-line bg-surface/40' : 'border-line-soft opacity-45')}>
                  <div className="flex items-center justify-between">
                    <span className="label">{primary ? 'Principal' : v > 0 ? 'Secundario' : 'No encaja'}</span>
                    <span className={cx('num text-[13px]', primary ? 'text-green' : 'text-fg')}>{v}</span>
                  </div>
                  <div className="mt-1.5 text-[12.5px] text-fg">{s}</div>
                  <div className="mt-2 h-[3px] bg-line"><div className={primary ? 'h-full bg-green' : 'h-full bg-blue'} style={{ width: `${v}%` }} /></div>
                </div>
              );
            })}
          </div>
        </Panel>
      </motion.div>
    </div>
  );
}
