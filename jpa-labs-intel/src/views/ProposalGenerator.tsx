import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Sparkles, Pencil, Download, Copy, Loader2, Check } from 'lucide-react';
import { COMPANIES, byId } from '../data/demo';
import { proposal } from '../data/sales';
import { useStore } from '../store';
import { Btn, DemoNote, Field, Panel, ViewHeader, cx, inputCls } from '../components/ui';

const SECTIONS = ['Company information', 'Executive summary', 'Diagnosed problems', 'Proposed solution', 'Scope of work', 'Implementation roadmap', 'Expected business impact', 'Investment', 'Next steps'] as const;
type Sec = (typeof SECTIONS)[number];

export default function ProposalGenerator() {
  const { focus, setFocus, toast, moveStage, stages } = useStore();
  const c = byId(focus);
  const base = useMemo(() => proposal(c), [c]);
  const [on, setOn] = useState<Record<Sec, boolean>>(() => Object.fromEntries(SECTIONS.map((s) => [s, true])) as Record<Sec, boolean>);
  const [lang, setLang] = useState('English');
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
      toast(`Proposal generated for ${c.name} (demo)`, 'green');
    }, 220 * SECTIONS.length + 100);
  }

  function asText() {
    return [
      `PROPOSAL · ${title}`, `Prepared by JPA LABS for ${c.name}`, '', 'EXECUTIVE SUMMARY', summary, '',
      'DIAGNOSED PROBLEMS', ...base.problems.map((p) => `- ${p}`), '', 'PROPOSED SOLUTION', ...base.solution.map((p) => `- ${p}`), '',
      'SCOPE OF WORK', ...base.scope.map((p) => `- ${p}`), '', 'ROADMAP', ...base.roadmap.map((r) => `- ${r.w}: ${r.t}`), '',
      'INVESTMENT', ...base.investment.map((r) => `- ${r.k}: ${r.v}`), '', 'NEXT STEPS', ...base.next.map((p) => `- ${p}`),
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
        code="09"
        title="Proposal Generator"
        subtitle="Turns the diagnosis into a client-ready proposal in one click. Edit any text before exporting."
        actions={
          <>
            <Btn variant="primary" icon={busy ? Loader2 : Sparkles} onClick={generate} disabled={busy} className={busy ? '[&_svg]:animate-spin' : ''}>Generate Proposal</Btn>
            <Btn variant="outline" icon={edit ? Check : Pencil} onClick={() => { setEdit((e) => !e); if (edit) toast('Edits saved in this session'); }}>{edit ? 'Done editing' : 'Edit Proposal'}</Btn>
            <Btn variant="outline" icon={Download} onClick={() => { toast('Opening print dialog · choose “Save as PDF”'); setTimeout(() => window.print(), 300); }}>Export PDF</Btn>
            <Btn variant="outline" icon={Copy} onClick={() => { navigator.clipboard?.writeText(asText()); toast('Proposal copied to clipboard', 'green'); }}>Copy Proposal</Btn>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-5 print:hidden">
          <Panel title="Configuration" icon={FileText}>
            <div className="space-y-3">
              <Field label="Company">
                <select value={focus} onChange={(e) => setFocus(e.target.value)} className={inputCls}>
                  {COMPANIES.map((x) => <option key={x.id} value={x.id} className="bg-surface">{x.name}</option>)}
                </select>
              </Field>
              <Field label="Language">
                <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputCls}>
                  {['English', 'Deutsch (coming soon)', 'Français (coming soon)', 'Español (coming soon)'].map((l) => <option key={l} className="bg-surface">{l}</option>)}
                </select>
              </Field>
              <div>
                <div className="label mb-2">Sections</div>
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
                  if (stages[c.id] !== 'Won') { moveStage(c.id, 'Proposal Sent'); toast(`${c.name} marked as Proposal Sent in the CRM`, 'green'); }
                }}
              >
                Mark as sent in CRM
              </Btn>
            </div>
          </Panel>
          <DemoNote>Generated from the demo dossier. Figures are illustrative and must be reviewed before any real use.</DemoNote>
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
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#168BFF]">JPA LABS · PROPOSAL</div>
                {edit ? (
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-[440px] border border-[#BFD7F2] bg-white px-2 py-1 text-[24px] font-semibold text-[#0B1B2E] outline-none" />
                ) : (
                  <h2 className="mt-2 max-w-[480px] text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[#0B1B2E]">{title}</h2>
                )}
                <div className="mt-2 text-[13px] text-[#5A6B7D]">Prepared for {c.name} · {c.city}</div>
              </div>
              <div className="text-right font-mono text-[10.5px] leading-relaxed text-[#5A6B7D]">
                <div>REF JPA-{c.id.toUpperCase()}-2612</div>
                <div>{new Date().toLocaleDateString('de-CH')}</div>
                <div>VALID 30 DAYS</div>
                <div className="mt-1 text-[#C27C0E]">DEMO DOCUMENT</div>
              </div>
            </div>

            {busy && built < SECTIONS.length && (
              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-[#168BFF]"><Loader2 size={13} className="animate-spin" /> Writing “{SECTIONS.at(built)}”…</div>
            )}

            <div className="text-[13.5px] leading-relaxed">
              {visible('Company information') && (<><H n={++n}>Company information</H>
                <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-[13px]">
                  <span className="text-[#5A6B7D]">Company</span><span>{c.name}</span>
                  <span className="text-[#5A6B7D]">Industry</span><span>{c.industry} · {c.sub}</span>
                  <span className="text-[#5A6B7D]">Location</span><span>{c.city}, {c.country}</span>
                  <span className="text-[#5A6B7D]">Size</span><span>~{c.employees} employees</span>
                </div></>)}
              {visible('Executive summary') && (<><H n={++n}>Executive summary</H>
                {edit ? <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} className="w-full border border-[#BFD7F2] bg-white p-2 outline-none" /> : <p>{summary}</p>}</>)}
              {visible('Diagnosed problems') && (<><H n={++n}>Diagnosed problems</H><ul className="list-disc space-y-1 pl-5">{base.problems.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Proposed solution') && (<><H n={++n}>Proposed solution</H><ul className="list-disc space-y-1 pl-5">{base.solution.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Scope of work') && (<><H n={++n}>Scope of work</H><ol className="list-decimal space-y-1 pl-5">{base.scope.map((p) => <li key={p}>{p}</li>)}</ol></>)}
              {visible('Implementation roadmap') && (<><H n={++n}>Implementation roadmap</H>
                <div className="grid grid-cols-5 gap-1">
                  {base.roadmap.map((r, i) => (
                    <div key={r.w} className="border-t-2 pt-2" style={{ borderColor: i === 0 ? '#168BFF' : '#BFD7F2' }}>
                      <div className="font-mono text-[10.5px] text-[#168BFF]">{r.w}</div>
                      <div className="text-[12px]">{r.t}</div>
                    </div>
                  ))}
                </div></>)}
              {visible('Expected business impact') && (<><H n={++n}>Expected business impact</H><ul className="list-disc space-y-1 pl-5">{base.impact.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {visible('Investment') && (<><H n={++n}>Investment</H>
                <table className="w-full text-[13px]"><tbody>{base.investment.map((r) => (
                  <tr key={r.k} className="border-b border-[#D5DDE6]"><td className="py-2">{r.k}</td><td className="py-2 text-right font-mono">{r.v}</td></tr>
                ))}</tbody></table>
                <p className="mt-2 text-[11.5px] text-[#5A6B7D]">Prices excl. VAT. Illustrative figures for this demo.</p></>)}
              {visible('Next steps') && (<><H n={++n}>Next steps</H><ol className="list-decimal space-y-1 pl-5">{base.next.map((p) => <li key={p}>{p}</li>)}</ol></>)}
            </div>

            <div className="mt-10 flex items-end justify-between border-t border-[#D5DDE6] pt-4 text-[11px] text-[#5A6B7D]">
              <span>JPA LABS · AI · Automation · Growth</span>
              <span className="font-mono">{lang.split(' ')[0]}</span>
            </div>
          </motion.article>
        </div>
      </div>
    </div>
  );
}
