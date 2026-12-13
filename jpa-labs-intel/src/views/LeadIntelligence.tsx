import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Users, UserSearch, Network, Lock, Bot, CheckCircle2, Loader2 } from 'lucide-react';
import { COMPANIES, type Person } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, ScoreBar, Select, ViewHeader, cx, inputCls } from '../components/ui';

const STEPS = ['Empresa identificada', 'Organigrama trazado', 'Cargos que deciden la compra localizados', 'Perfil profesional público revisado', 'Enfoque recomendado'];
const STATUS_TONE: Record<Person['status'], 'muted' | 'blue' | 'cyan' | 'green' | 'amber'> = {
  'Sin contactar': 'muted', Investigando: 'blue', Contactado: 'cyan', 'Ha respondido': 'amber', 'Reunión agendada': 'green',
};

export default function LeadIntelligence() {
  const { go, openDossier, toast } = useStore();
  const all = useMemo(() => COMPANIES.flatMap((c) => c.people.map((p, i) => ({ ...p, key: `${c.id}-${i}`, company: c }))).sort((a, b) => b.score - a.score), []);
  const [status, setStatus] = useState('Todos');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(all[0].key);
  const [step, setStep] = useState(0);
  const rows = all.filter((r) => (status === 'Todos' || r.status === status) && (!q || `${r.name} ${r.company.name} ${r.title}`.toLowerCase().includes(q.toLowerCase())));
  const p = all.find((r) => r.key === sel)!;
  const peers = p.company.people;

  useEffect(() => {
    setStep(0);
    const t = setInterval(() => setStep((s) => (s >= STEPS.length ? s : s + 1)), 380);
    return () => clearInterval(t);
  }, [sel]);

  return (
    <div>
      <ViewHeader title="Decisores" subtitle="Quién decide en cada empresa, qué le importa y cómo abordarle. Todas las personas son ficticias; no se guarda ni se inventa ningún dato de contacto." />
      <div className="mb-5"><DemoNote>Solo personas ficticias. En la versión real, los decisores vendrían de fuentes profesionales públicas respetando la ley de protección de datos (nDSG / RGPD). Nunca se inventan emails ni teléfonos.</DemoNote></div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel
          title={`Decisores · ${rows.length} · pulsa uno para ver su perfil`}
          icon={Users}
          actions={
            <div className="flex gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" className={cx(inputCls, 'h-7 w-36 text-[11.5px]')} />
              <Select value={status} onChange={setStatus} options={['Todos', 'Sin contactar', 'Investigando', 'Contactado', 'Ha respondido', 'Reunión agendada']} className="h-7 w-40 text-[11.5px]" />
            </div>
          }
          bodyClass="p-0"
        >
          <div className="max-h-[640px] overflow-auto">
            <table className="w-full min-w-[760px] text-[12.5px]">
              <thead className="sticky top-0 border-b border-line bg-surface">
                <tr>{['Persona', 'Empresa', 'Departamento', 'Estado', 'Puntuación'].map((h) => <th key={h} className="label px-3 py-2.5 text-left font-normal">{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key} onClick={() => setSel(r.key)} className={cx('cursor-pointer border-b border-line-soft', sel === r.key ? 'bg-blue/[0.09]' : 'hover:bg-white/[0.02]')}>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center border border-line bg-ink font-mono text-[10px] text-muted">{r.name.split(' ').map((n) => n[0]).join('')}</span>
                        <span><span className="block text-fg">{r.name}</span><span className="block text-[11px] text-muted">{r.title}</span></span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-muted">{r.company.name}</td>
                    <td className="px-3 py-2.5 text-muted">{r.department}</td>
                    <td className="px-3 py-2.5"><Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge></td>
                    <td className="px-3 py-2.5"><ScoreBar value={Math.max(20, r.score)} width="w-14" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Perfil del decisor" icon={UserSearch} actions={<Badge tone="amber">Persona ficticia</Badge>}>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center border border-cyan/40 bg-cyan/[0.07] font-mono text-[15px] text-cyan">{p.name.split(' ').map((n) => n[0]).join('')}</div>
              <div>
                <div className="text-[18px] font-semibold text-fg">{p.name}</div>
                <div className="text-[12.5px] text-muted">{p.title} · {p.company.name}</div>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-[130px_minmax(0,1fr)] gap-y-2 text-[12.5px]">
              <dt className="text-muted">Departamento</dt><dd className="text-fg">{p.department}</dd>
              <dt className="text-muted">Perfil profesional</dt><dd className="text-fg">{p.profile}</dd>
              <dt className="text-muted">Estado del contacto</dt><dd><Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge></dd>
              <dt className="text-muted">Puntuación</dt><dd><ScoreBar value={Math.max(20, p.score)} width="w-28" /></dd>
              <dt className="text-muted">Datos de contacto</dt><dd className="flex items-center gap-1.5 text-dim"><Lock size={12} /> No se recogen en la demo</dd>
            </dl>
            <div className="mt-4 border border-line bg-ink/40 p-3">
              <div className="label mb-1">Cómo abordarle</div>
              <div className="text-[13px] text-cyan">{p.approach}</div>
            </div>
            <div className="mt-4 flex gap-2">
              <Btn variant="outline" onClick={() => openDossier(p.company.id)}>Ficha de la empresa</Btn>
              <Btn variant="primary" icon={Bot} onClick={() => { go('sales', p.company.id); toast(`Asistente de ventas cargado con ${p.company.name}`); }}>Preparar mensaje</Btn>
            </div>
          </Panel>

          <Panel title="Cómo se identifica al decisor" icon={Network}>
            <ol className="space-y-2">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2.5 text-[12.5px]">
                  {i < step ? <CheckCircle2 size={14} className="text-green" /> : i === step ? <Loader2 size={14} className="animate-spin text-cyan" /> : <span className="h-3.5 w-3.5 border border-line" />}
                  <span className={i < step ? 'text-fg' : 'text-dim'}>{s}</span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col items-center">
              <div className="border border-line bg-surface px-3 py-1.5 text-[11.5px] text-fg">{p.company.name}</div>
              <div className="h-4 w-px bg-line" />
              <div className="relative flex gap-3">
                {peers.length > 1 && <div className="absolute -top-px left-[16%] right-[16%] h-px bg-line" />}
                {peers.map((x) => (
                  <motion.div key={x.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: step >= 2 ? 1 : 0.2, y: 0 }} className="flex flex-col items-center">
                    <div className="h-3 w-px bg-line" />
                    <div className={cx('border px-2.5 py-1.5 text-center', x.name === p.name ? 'border-cyan/60 bg-cyan/[0.08]' : 'border-line bg-surface/60')}>
                      <div className="text-[11.5px] text-fg">{x.name}</div>
                      <div className="text-[10px] text-muted">{x.title}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
