import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, Pencil, Download, Copy, Loader2, Check } from 'lucide-react';
import { COMPANIES, byId } from '../data/demo';
import { proposal } from '../data/sales';
import { useStore } from '../store';
import { Btn, DemoNote, Field, Panel, ViewHeader, cx, inputCls } from '../components/ui';

const SECTIONS = ['Datos de la empresa', 'Resumen', 'Problemas detectados', 'Solución propuesta', 'Alcance del trabajo', 'Plan de implementación', 'Impacto esperado', 'Inversión', 'Próximos pasos'] as const;
type Sec = (typeof SECTIONS)[number];

export default function ProposalGenerator() {
  const { focus, setFocus, toast, moveStage, stages } = useStore();
  const c = byId(focus);
  const base = useMemo(() => proposal(c), [c]);
  const [on, setOn] = useState<Record<Sec, boolean>>(() => Object.fromEntries(SECTIONS.map((s) => [s, true])) as Record<Sec, boolean>);
  const [lang, setLang] = useState('Español');
  const [built, setBuilt] = useState<number>(SECTIONS.length);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState(base.title);
  const [summary, setSummary] = useState(base.summary);

  useEffect(() => { setTitle(base.title); setSummary(base.summary); }, [base]);

  function generate() {
    setBusy(true);
    setEdit(false);
    setBuilt(0);
    SECTIONS.forEach((_, i) => setTimeout(() => setBuilt(i + 1), 220 * (i + 1)));
    setTimeout(() => {
      setBusy(false);
      toast(`Propuesta generada para ${c.name} (demo)`, 'green');
    }, 220 * SECTIONS.length + 100);
  }

  function asText() {
    return [
      `PROPUESTA · ${title}`, `Preparada por JPA LABS para ${c.name}`, '', 'RESUMEN', summary, '',
      'PROBLEMAS DETECTADOS', ...base.problems.map((p) => `- ${p}`), '', 'SOLUCIÓN PROPUESTA', ...base.solution.map((p) => `- ${p}`), '',
      'ALCANCE DEL TRABAJO', ...base.scope.map((p) => `- ${p}`), '', 'PLAN DE IMPLEMENTACIÓN', ...base.roadmap.map((r) => `- ${r.w}: ${r.t}`), '',
      'INVERSIÓN', ...base.investment.map((r) => `- ${r.k}: ${r.v}`), '', 'PRÓXIMOS PASOS', ...base.next.map((p) => `- ${p}`),
    ].join('\n');
  }

  const visible = (s: Sec) => on[s] && SECTIONS.indexOf(s) < built;
  const H = ({ n, children }: { n: number; children: React.ReactNode }) => (
    <h3 className="mb-2 mt-7 flex items-baseline gap-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#0B1B2E]">
      <span className="font-mono text-[11px] text-[#168BFF]">{String(n).padStart(2, '0')}</span>{children}
    </h3>
  );
  let n = 0;

  return (
    <div>
      <ViewHeader
        title="Propuestas"
        subtitle="Convierte el análisis en una propuesta lista para el cliente con un clic. Puedes editar cualquier texto antes de copiarla o exportarla."
        actions={
          <>
            <Btn variant="primary" icon={busy ? Loader2 : Sparkles} onClick={generate} disabled={busy} className={busy ? '[&_svg]:animate-spin' : ''}>Generar propuesta</Btn>
            <Btn variant="outline" icon={edit ? Check : Pencil} onClick={() => { setEdit((e) => !e); if (edit) toast('Cambios guardados en esta sesión'); }}>{edit ? 'Terminar edición' : 'Editar'}</Btn>
            <Btn variant="outline" icon={Download} onClick={() => { toast('Se abre el diálogo de impresión: elige «Guardar como PDF». Si no se abre (en el enlace de Claude está bloqueado), usa «Copiar propuesta».'); setTimeout(() => { try { window.print(); } catch { /* bloqueado por el visor */ } }, 300); }}>Exportar PDF</Btn>
            <Btn variant="outline" icon={Copy} onClick={() => { navigator.clipboard?.writeText(asText()); toast('Propuesta copiada: ya puedes pegarla en un email o documento', 'green'); }}>Copiar propuesta</Btn>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-5 print:hidden">
          <Panel title="Configuración" icon={FileText}>
            <div className="space-y-3">
              <Field label="Empresa">
                <select value={focus} onChange={(e) => setFocus(e.target.value)} className={inputCls}>
                  {COMPANIES.map((x) => <option key={x.id} value={x.id} className="bg-surface">{x.name}</option>)}
                </select>
              </Field>
              <Field label="Idioma">
                <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputCls}>
                  {['Español', 'Deutsch (próximamente)', 'Français (próximamente)', 'English (próximamente)'].map((l) => <option key={l} className="bg-surface">{l}</option>)}
                </select>
              </Field>
              <div>
                <div className="label mb-2">Secciones a incluir</div>
                <div className="space-y-1">
                  {SECTIONS.map((s) => (
                    <label key={s} className="flex cursor-pointer items-center gap-2 text-[12.5px] text-muted hover:text-fg">
                      <input type="checkbox" checked={on[s]} onChange={() => setOn((o) => ({ ...o, [s]: !o[s] }))} className="accent-cyan" />
                      {s}
                    </label>
                  ))}
                </div>
              </div>
              <Btn
                variant="outline"
                className="w-full"
                onClick={() => {
                  if (stages[c.id] !== 'Ganada') { moveStage(c.id, 'Propuesta enviada'); toast(`${c.name} pasa a «Propuesta enviada» en el CRM`, 'green'); }
                }}
              >
                Marcar como enviada en el CRM
              </Btn>
            </div>
          </Panel>
          <DemoNote>Generada a partir de la ficha demo. Las cifras son orientativas y hay que revisarlas antes de usarla de verdad.</DemoNote>
        </div>

        <div className="overflow-x-auto">
          <motion.article
            key={focus}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            id="proposal-doc"
            className={cx('mx-auto w-full min-w-[640px] max-w-[860px] bg-[#F7F9FB] px-12 py-12 text-[#1C2733] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]', edit && 'outline outline-2 outline-offset-4 outline-cyan/60')}
          >
            <div className="flex items-start justify-between border-b border-[#D5DDE6] pb-6">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#168BFF]">JPA LABS · PROPUESTA</div>
                {edit ? (
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-[440px] border border-[#BFD7F2] bg-white px-2 py-1 text-[24px] font-semibold text-[#0B1B2E] outline-none" />
                ) : (
                  <h2 className="mt-2 max-w-[480px] text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[#0B1B2E]">{title}</h2>
                )}
                <div className="mt-2 text-[13px] text-[#5A6B7D]">Preparada para {c.name} · {c.city}</div>
              </div>
              <div className="text-right font-mono text-[10.5px] leading-relaxed text-[#5A6B7D]">
                <div>REF JPA-{c.id.toUpperCase()}-2612</div>
                <div>{new Date().toLocaleDateString('de-CH')}</div>
                <div>VÁLIDA 30 DÍAS</div>
                <div className="mt-1 text-[#C27C0E]">DOCUMENTO DEMO</div>
              </div>
            </div>

            {busy && built < SECTIONS.length && (
              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-[#168BFF]"><Loader2 size={13} className="animate-spin" /> Redactando «{SECTIONS.at(built)}»…</div>
            )}

            <div className="text-[13.5px] leading-relaxed">
              {visible('Datos de la empresa') && (<><H n={++n}>Datos de la empresa</H>
                <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-[13px]">
                  <span className="text-[#5A6B7D]">Empresa</span><span>{c.name}</span>
                  <span className="text-[#5A6B7D]">Sector</span><span>{c.industry} · {c.sub}</span>
                  <span className="text-[#5A6B7D]">Ubicación</span><span>{c.city}, {c.country}</span>
                  <span className="text-[#5A6B7D]">Tamaño</span><span>~{c.employees} empleados</span>
                </div></>)}
              {visible('Resumen') && (<><H n={++n}>Resumen</H>
                {edit ? <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} className="w-full border border-[#BFD7F2] bg-white p-2 outline-none" /> : <p>{summary}</p>}</>)}
              {visible('Problemas detectados') && (<><H n={++n}>Problemas detectados</H><ul className="list-disc space-y-1 pl-5">{base.problems.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Solución propuesta') && (<><H n={++n}>Solución propuesta</H><ul className="list-disc space-y-1 pl-5">{base.solution.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Alcance del trabajo') && (<><H n={++n}>Alcance del trabajo</H><ol className="list-decimal space-y-1 pl-5">{base.scope.map((p) => <li key={p}>{p}</li>)}</ol></>)}
              {visible('Plan de implementación') && (<><H n={++n}>Plan de implementación</H>
                <div className="grid grid-cols-5 gap-1">
                  {base.roadmap.map((r, i) => (
                    <div key={r.w} className="border-t-2 pt-2" style={{ borderColor: i === 0 ? '#168BFF' : '#BFD7F2' }}>
                      <div className="font-mono text-[10.5px] text-[#168BFF]">{r.w}</div>
                      <div className="text-[12px]">{r.t}</div>
                    </div>
                  ))}
                </div></>)}
              {visible('Impacto esperado') && (<><H n={++n}>Impacto esperado</H><ul className="list-disc space-y-1 pl-5">{base.impact.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Inversión') && (<><H n={++n}>Inversión</H>
                <table className="w-full text-[13px]"><tbody>{base.investment.map((r) => (
                  <tr key={r.k} className="border-b border-[#D5DDE6]"><td className="py-2">{r.k}</td><td className="py-2 text-right font-mono">{r.v}</td></tr>
                ))}</tbody></table>
                <p className="mt-2 text-[11.5px] text-[#5A6B7D]">Precios sin IVA. Cifras orientativas para esta demo.</p></>)}
              {visible('Próximos pasos') && (<><H n={++n}>Próximos pasos</H><ol className="list-decimal space-y-1 pl-5">{base.next.map((p) => <li key={p}>{p}</li>)}</ol></>)}
            </div>

            <div className="mt-10 flex items-end justify-between border-t border-[#D5DDE6] pt-4 text-[11px] text-[#5A6B7D]">
              <span>JPA LABS · IA · Automatización · Crecimiento</span>
              <span className="font-mono">{lang.split(' ')[0]}</span>
            </div>
          </motion.article>
        </div>
      </div>
    </div>
  );
}
