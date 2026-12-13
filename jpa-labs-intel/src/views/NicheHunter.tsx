import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Radar, Play, Filter, ArrowUpDown, Search, RotateCcw, CheckCircle2, Loader2 } from 'lucide-react';
import { COMPANIES, COUNTRIES, INDUSTRIES, SERVICES, topService, type Company } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Field, Panel, PriorityBadge, ScoreBar, Select, ViewHeader, cx, inputCls } from '../components/ui';

const PHASES = [
  'Convirtiendo tu frase en un perfil de cliente ideal',
  'Revisando registros y directorios de empresas',
  'Analizando webs y presencia digital',
  'Detectando problemas en su forma de trabajar',
  'Uniendo cada problema con un servicio de JPA LABS',
  'Puntuando y ordenando las oportunidades',
];

const KEYWORDS: [RegExp, string][] = [
  [/dental|cl[ií]nica|clinic|fisio|physio|m[eé]dic|salud|health/i, 'Salud'],
  [/coche|alquiler|rent|movilidad|mobility|yate|yacht|veh[ií]culo|vehicle|supercar|superdeportivo/i, 'Movilidad'],
  [/hotel|restaurante|restaurant|hosteler|hospitality|evento|event/i, 'Hostelería'],
  [/inmobiliari|real estate|property|immobil/i, 'Inmobiliaria'],
  [/industria|f[aá]brica|manufactur|precisi/i, 'Industria'],
  [/log[ií]stic|transporte|freight|mayorista|wholesale/i, 'Logística'],
  [/tienda|shop|e-?commerce|comercio|retail|moda|ropa|fashion|vino|wine/i, 'Comercio y e-commerce'],
  [/abogad|despacho|law|legal|contab|asesor|accounting|treuhand|interiorismo|design/i, 'Servicios profesionales'],
  [/gimnasio|gym|fitness/i, 'Deporte y bienestar'],
];

const ALL = 'Todos';
type SortKey = 'score' | 'name' | 'employees' | 'industry' | 'priority';

interface Filters {
  country: string; region: string; industry: string; sub: string; empMin: number; empMax: number; revMax: number;
  maturityMax: number; stack: string; type: string; minScore: number; service: string;
}
const DEFAULT: Filters = { country: ALL, region: ALL, industry: ALL, sub: ALL, empMin: 0, empMax: 500, revMax: 50, maturityMax: 100, stack: '', type: ALL, minScore: 0, service: ALL };

function matches(c: Company, f: Filters) {
  const type = /B2B/.test(c.model) ? (/B2C/.test(c.model) ? 'Mixed' : 'B2B') : 'B2C';
  return (
    (f.country === ALL || c.country === f.country) &&
    (f.region === ALL || c.region === f.region) &&
    (f.industry === ALL || c.industry === f.industry) &&
    (f.sub === ALL || c.sub === f.sub) &&
    c.employees >= f.empMin && c.employees <= f.empMax && c.revenue <= f.revMax && c.maturity <= f.maturityMax &&
    (!f.stack || c.stack.join(' ').toLowerCase().includes(f.stack.toLowerCase())) &&
    (f.type === ALL || type === f.type || type === 'Mixed') &&
    c.score >= f.minScore &&
    (f.service === ALL || c.pains.some((p) => p.service === f.service))
  );
}

export default function NicheHunter() {
  const { openDossier, toast, nicheReq } = useStore();
  const [q, setQ] = useState('Busca empresas en Suiza de 10 a 100 empleados que capten clientes de forma ineficiente y necesiten automatización con IA.');
  const [f, setF] = useState<Filters>(DEFAULT);
  const [phase, setPhase] = useState(-1); // -1 sin escanear, 0..n escaneando, n terminado
  const [shown, setShown] = useState<Company[]>([]);
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: 'score', dir: -1 });
  const [needle, setNeedle] = useState('');
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }));

  const regions = useMemo(() => [ALL, ...new Set(COMPANIES.filter((c) => f.country === ALL || c.country === f.country).map((c) => c.region))], [f.country]);
  const subs = useMemo(() => [ALL, ...new Set(COMPANIES.filter((c) => f.industry === ALL || c.industry === f.industry).map((c) => c.sub))], [f.industry]);
  const target = useMemo(() => COMPANIES.filter((c) => matches(c, f)), [f]);

  /** Traduce la frase a filtros (simulación local, sin IA real). */
  function parseQuery(q: string, base: Filters) {
    const nf = { ...base };
    const country = COUNTRIES.find((c) => new RegExp(c, 'i').test(q)) ?? (/spain/i.test(q) ? 'España' : /switzerland|suiza/i.test(q) ? 'Suiza' : /germany/i.test(q) ? 'Alemania' : /ital/i.test(q) ? 'Italia' : null);
    if (country) nf.country = country;
    const emp = q.match(/(\d+)\s*(?:-|–|to|a|y)\s*(\d+)\s*(?:employees|empleados|trabajadores|personas)/i);
    if (emp) { nf.empMin = +emp[1]; nf.empMax = +emp[2]; }
    const ind = KEYWORDS.find(([re]) => re.test(q));
    if (ind) nf.industry = ind[1];
    if (/automati/i.test(q) && nf.service === ALL) nf.service = 'Automatización';
    if (/\b(AI|IA)\b|agente|agent|chatbot/i.test(q)) nf.service = 'Agentes de IA';
    if (/v[ií]deo|redes|contenido|instagram|social/i.test(q)) nf.service = 'Contenido y redes sociales';
    if (/\bweb\b|p[aá]gina/i.test(q)) nf.service = 'Webs y aplicaciones';
    if (/(captaci|acquisition|leads?)/i.test(q) && !ind && nf.service === ALL) nf.service = 'Agentes de IA';
    setF(nf);
    return nf;
  }

  function run(query: string = q, fresh = false) {
    const nf = parseQuery(query, fresh ? DEFAULT : f);
    setShown([]);
    setPhase(0);
    const found = COMPANIES.filter((c) => matches(c, nf));
    const res = found.length ? found : COMPANIES.filter((c) => matches(c, { ...nf, service: ALL }));
    PHASES.forEach((_, i) => setTimeout(() => setPhase(i + 1), 650 * (i + 1)));
    res.sort((a, b) => b.score - a.score).forEach((c, i) => setTimeout(() => setShown((s) => [...s, c]), 650 * 3 + i * 260));
    setTimeout(() => toast(`Búsqueda completada · ${res.length} empresas encajan con el perfil (datos demo)`, 'green'), 650 * PHASES.length + 200);
  }

  useEffect(() => {
    // Primera visita: escaneo automático para que la vista nunca aparezca vacía.
    // Si viene una búsqueda del asistente de voz, se usa esa frase.
    const t = setTimeout(() => { if (nicheReq) { setQ(nicheReq.q); run(nicheReq.q, true); } else run(); }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nicheReq?.n]);

  const rows = useMemo(() => {
    const s = needle.toLowerCase();
    const pr = { ALTA: 3, MEDIA: 2, BAJA: 1 };
    return shown
      .filter((c) => !s || `${c.name} ${c.city} ${c.sub} ${c.pains[0].problem}`.toLowerCase().includes(s))
      .sort((a, b) => {
        const v = sort.k === 'priority' ? pr[a.priority] - pr[b.priority] : sort.k === 'name' || sort.k === 'industry' ? a[sort.k].localeCompare(b[sort.k]) : a[sort.k] - b[sort.k];
        return v * sort.dir;
      });
  }, [shown, needle, sort]);

  const scanning = phase >= 0 && phase < PHASES.length;
  const Th = ({ k, children, className }: { k?: SortKey; children: React.ReactNode; className?: string }) => (
    <th className={cx('label whitespace-nowrap px-3 py-2.5 text-left font-normal', className)}>
      {k ? (
        <button onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : -1 }))} className={cx('inline-flex items-center gap-1 hover:text-fg', sort.k === k && 'text-cyan')}>
          {children} <ArrowUpDown size={10} />
        </button>
      ) : children}
    </th>
  );

  return (
    <div>
      <ViewHeader title="Buscador de nichos" subtitle="Describe con tus palabras qué empresas buscas. El sistema lo convierte en un perfil de cliente ideal, encuentra las que encajan y las ordena por oportunidad." />

      <Panel className="mb-5" corner>
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Radar size={16} className="absolute left-3.5 top-3.5 text-cyan" />
            <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={2} className="w-full resize-none border border-line bg-ink/70 py-3 pl-10 pr-3 text-[14px] leading-relaxed text-fg outline-none focus:border-cyan/60" />
          </div>
          <div className="flex flex-col gap-2 lg:w-[230px]">
            <Btn variant="primary" icon={scanning ? Loader2 : Play} onClick={() => run()} disabled={scanning} className={cx('h-12 text-[12.5px] tracking-[0.16em]', scanning && '[&_svg]:animate-spin')}>
              {scanning ? 'BUSCANDO…' : 'EJECUTAR BÚSQUEDA'}
            </Btn>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="label self-center">Prueba un ejemplo:</span>
          {[['Coches de lujo', 'Busca empresas de alquiler de coches de lujo en Suiza de 5 a 100 empleados que necesiten vídeos y redes sociales.'], ['Clínicas', 'Busca clínicas en Suiza de 10 a 100 empleados que necesiten un agente de IA para las citas.'], ['Hoteles', 'Busca hoteles y restaurantes de 10 a 100 empleados que necesiten contenido para redes.']].map(([ex, full]) => (
            <button key={ex} onClick={() => { setQ(full); run(full, true); }} disabled={scanning} className="border border-line px-2 py-1 text-[11px] text-muted hover:border-cyan/50 hover:text-cyan">{ex}</button>
          ))}
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[290px_minmax(0,1fr)]">
        <Panel title="Filtros" icon={Filter} actions={<button onClick={() => setF(DEFAULT)} className="flex items-center gap-1 text-[11px] text-muted hover:text-cyan"><RotateCcw size={11} /> Reiniciar</button>}>
          <div className="space-y-3">
            <Field label="País"><Select value={f.country} onChange={(v) => setF((x) => ({ ...x, country: v, region: ALL }))} options={[ALL, ...COUNTRIES]} /></Field>
            <Field label="Región"><Select value={f.region} onChange={(v) => set('region', v)} options={regions} /></Field>
            <Field label="Sector"><Select value={f.industry} onChange={(v) => setF((x) => ({ ...x, industry: v, sub: ALL }))} options={[ALL, ...INDUSTRIES]} /></Field>
            <Field label="Subsector"><Select value={f.sub} onChange={(v) => set('sub', v)} options={subs} /></Field>
            <Field label={`Empleados · de ${f.empMin} a ${f.empMax}`}>
              <div className="flex gap-2">
                <input type="number" value={f.empMin} onChange={(e) => set('empMin', +e.target.value)} className={inputCls} />
                <input type="number" value={f.empMax} onChange={(e) => set('empMax', +e.target.value)} className={inputCls} />
              </div>
            </Field>
            <Field label={`Facturación est. · hasta CHF ${f.revMax} M`}><input type="range" min={1} max={50} value={f.revMax} onChange={(e) => set('revMax', +e.target.value)} className="accent-cyan" /></Field>
            <Field label={`Madurez digital · máx. ${f.maturityMax}`}><input type="range" min={10} max={100} value={f.maturityMax} onChange={(e) => set('maturityMax', +e.target.value)} className="accent-cyan" /></Field>
            <Field label="Usa la herramienta…"><input value={f.stack} onChange={(e) => set('stack', e.target.value)} placeholder="p. ej. Excel, WordPress" className={inputCls} /></Field>
            <Field label="Tipo de negocio"><Select value={f.type} onChange={(v) => set('type', v)} options={[ALL, 'B2B', 'B2C']} /></Field>
            <Field label={`Puntuación mínima · ${f.minScore}`}><input type="range" min={0} max={95} value={f.minScore} onChange={(e) => set('minScore', +e.target.value)} className="accent-cyan" /></Field>
            <Field label="Servicio que necesitan"><Select value={f.service} onChange={(v) => set('service', v)} options={[ALL, ...SERVICES]} /></Field>
            <div className="flex items-center justify-between border-t border-line-soft pt-3">
              <span className="font-mono text-[10.5px] text-muted">{target.length} ENCAJAN AHORA</span>
              <Btn variant="outline" icon={Play} onClick={() => run()} disabled={scanning}>Buscar de nuevo</Btn>
            </div>
          </div>
        </Panel>

        <div className="space-y-5">
          <AnimatePresence>
            {phase >= 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                <Panel title="Búsqueda en curso" icon={Radar} actions={<span className="num text-[11px] text-cyan">{Math.round((Math.min(phase, PHASES.length) / PHASES.length) * 100)}%</span>}>
                  <div className="grid gap-4 md:grid-cols-[150px_minmax(0,1fr)]">
                    <div className="relative mx-auto h-[130px] w-[130px]">
                      <div className="absolute inset-0 rounded-full border border-line" />
                      <div className="absolute inset-[22%] rounded-full border border-line" />
                      <div className="absolute inset-[44%] rounded-full border border-line" />
                      {scanning && (
                        <motion.div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg, rgba(0,217,255,0.35), transparent 30%)' }} animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }} />
                      )}
                      {shown.slice(0, 10).map((c, i) => (
                        <span key={c.id} className="absolute h-1.5 w-1.5 rounded-full bg-green shadow-[0_0_6px_#18D69B]" style={{ left: `${50 + 38 * Math.cos(i * 2.1) * ((i % 3) + 1) / 3}%`, top: `${50 + 38 * Math.sin(i * 2.1) * ((i % 3) + 1) / 3}%` }} />
                      ))}
                    </div>
                    <ul className="space-y-1.5">
                      {PHASES.map((p, i) => (
                        <li key={p} className="flex items-center gap-2.5 text-[12.5px]">
                          {i < phase ? <CheckCircle2 size={14} className="text-green" /> : i === phase ? <Loader2 size={14} className="animate-spin text-cyan" /> : <span className="h-3.5 w-3.5 border border-line" />}
                          <span className={i < phase ? 'text-fg' : i === phase ? 'text-cyan' : 'text-dim'}>{p}</span>
                        </li>
                      ))}
                      <li className="pt-2"><DemoNote>Búsqueda simulada sobre los datos demo. No se consulta ningún registro, web ni API.</DemoNote></li>
                    </ul>
                  </div>
                </Panel>
              </motion.div>
            )}
          </AnimatePresence>

          <Panel
            title={`Resultados · ${shown.length} empresas (haz clic en una fila para ver su ficha)`}
            icon={Search}
            actions={
              <div className="relative">
                <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-dim" />
                <input value={needle} onChange={(e) => setNeedle(e.target.value)} placeholder="Filtrar resultados" className={cx(inputCls, 'h-7 w-48 pl-7 text-[11.5px]')} />
              </div>
            }
            bodyClass="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse">
                <thead className="border-b border-line bg-ink/40">
                  <tr>
                    <Th k="name">Empresa</Th>
                    <Th k="industry">Sector</Th>
                    <Th>Ubicación</Th>
                    <Th k="employees">Empl.</Th>
                    <Th k="score">Oportunidad</Th>
                    <Th>Problema principal</Th>
                    <Th>Servicio recomendado</Th>
                    <Th k="priority">Prioridad</Th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {rows.map((c) => (
                      <motion.tr key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} onClick={() => openDossier(c.id)} className="cursor-pointer border-b border-line-soft text-[12.5px] hover:bg-blue/[0.06]">
                        <td className="px-3 py-2.5"><div className="text-fg">{c.name}</div><div className="font-mono text-[10.5px] text-dim">{c.domain}</div></td>
                        <td className="px-3 py-2.5 text-muted">{c.industry}<div className="text-[11px] text-dim">{c.sub}</div></td>
                        <td className="px-3 py-2.5 text-muted">{c.city}<div className="text-[11px] text-dim">{c.country}</div></td>
                        <td className="num px-3 py-2.5 text-fg">{c.employees}</td>
                        <td className="px-3 py-2.5"><ScoreBar value={c.score} width="w-16" /></td>
                        <td className="max-w-[220px] px-3 py-2.5 text-muted">{c.pains[0].problem}</td>
                        <td className="px-3 py-2.5"><Badge tone="blue">{topService(c)}</Badge></td>
                        <td className="px-3 py-2.5"><PriorityBadge p={c.priority} /></td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              {shown.length === 0 && !scanning && <div className="px-4 py-10 text-center text-[12.5px] text-muted">Pulsa «Ejecutar búsqueda» para descubrir empresas.</div>}
              {scanning && shown.length === 0 && <div className="px-4 py-10 text-center font-mono text-[11px] text-cyan">BUSCANDO EMPRESAS…</div>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
