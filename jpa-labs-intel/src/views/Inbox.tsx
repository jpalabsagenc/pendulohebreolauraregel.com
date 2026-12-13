import { useState } from 'react';
import { Mail, Check, X, Pencil, Copy, Lock, Sparkles, RotateCcw, ShieldCheck } from 'lucide-react';
import { useStore, type Draft } from '../store';
import { COMPANIES, byId } from '../data/demo';
import { useN8n } from '../lib/n8n';
import { Badge, Btn, DemoNote, Panel, Select, ViewHeader, cx, inputCls } from '../components/ui';

const TABS = [
  { id: 'pendiente', label: 'Por aprobar' },
  { id: 'aprobado', label: 'Aprobados' },
  { id: 'descartado', label: 'Descartados' },
] as const;

export default function Inbox() {
  const { drafts, updateDraft, addDraft, toast, openDossier } = useStore();
  const n8n = useN8n();
  const [tab, setTab] = useState<Draft['status']>('pendiente');
  const [sel, setSel] = useState<string | null>(drafts[0]?.id ?? null);
  const [edit, setEdit] = useState(false);
  const [newFor, setNewFor] = useState(COMPANIES[3].name);
  const list = drafts.filter((d) => d.status === tab);
  const cur = drafts.find((d) => d.id === sel && d.status === tab) ?? list[0];

  function approve(d: Draft) {
    updateDraft(d.id, { status: 'aprobado' });
    setEdit(false);
    n8n.emit('email.aprobado', { empresa: byId(d.companyId).name, para: d.to, email_destino: '', asunto: d.subject, cuerpo: d.body, aprobado_por: 'usuario' });
    toast('Aprobado por ti. En la demo no se envía: en la versión real n8n lo enviaría ahora, solo porque tú lo has aprobado.', 'green');
  }
  function discard(d: Draft) {
    updateDraft(d.id, { status: 'descartado' });
    setEdit(false);
    n8n.emit('email.descartado', { empresa: byId(d.companyId).name, asunto: d.subject });
    toast('Borrador descartado. No se ha enviado nada.', 'cyan');
  }
  function copy(d: Draft) {
    navigator.clipboard?.writeText(`Asunto: ${d.subject}\n\n${d.body}`).then(() => toast('Copiado. Pégalo en tu correo si quieres enviarlo tú.', 'green'), () => toast('No se pudo copiar aquí.', 'amber'));
  }
  function create() {
    const c = COMPANIES.find((x) => x.name === newFor)!;
    const d = addDraft(c.id);
    setTab('pendiente');
    setSel(d.id);
    n8n.emit('email.borrador_creado', { empresa: c.name, asunto: d.subject, cuerpo: d.body, estado: 'pendiente de aprobación' });
    toast(`Max ha redactado un email para ${c.name}.`, 'amber');
  }

  return (
    <div className="space-y-5">
      <ViewHeader title="Bandeja de aprobación" subtitle="Max redacta los emails para conseguir reuniones. Tú decides: aprobar, editar o descartar." />

      <div className="flex items-start gap-3 border border-green/30 bg-green/[0.05] p-3.5">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-green" />
        <div className="text-[12.5px] leading-relaxed text-fg/90">
          <b className="text-green">Regla bloqueada:</b> Max no puede escribir ni mandar nada a nadie sin tu consentimiento. Cada email se queda aquí como borrador hasta que tú pulses <b>Aprobar</b>.
          En esta demo, ni siquiera al aprobar se envía nada.
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel title="Pedir a Max un email nuevo" icon={Sparkles}>
            <div className="flex gap-2">
              <Select value={newFor} onChange={setNewFor} options={COMPANIES.map((c) => c.name)} className="min-w-0 flex-1" />
              <Btn variant="primary" icon={Sparkles} onClick={create}>Redactar</Btn>
            </div>
            <p className="mt-2 text-[11px] text-dim">También puedes decirle a Max: «Crea un email para Velocità».</p>
          </Panel>

          <Panel title="Borradores" icon={Mail} bodyClass="p-0">
            <div className="flex border-b border-line-soft">
              {TABS.map((t) => {
                const n = drafts.filter((d) => d.status === t.id).length;
                return (
                  <button key={t.id} onClick={() => { setTab(t.id); setEdit(false); }} className={cx('flex-1 border-b-2 px-2 py-2 text-[12px]', tab === t.id ? 'border-cyan text-cyan' : 'border-transparent text-muted hover:text-fg')}>
                    {t.label} <span className="num text-[11px] text-dim">{n}</span>
                  </button>
                );
              })}
            </div>
            <div className="max-h-[480px] overflow-y-auto">
              {list.length === 0 && <div className="px-4 py-8 text-center text-[12px] text-muted">No hay emails aquí.</div>}
              {list.map((d) => (
                <button key={d.id} onClick={() => { setSel(d.id); setEdit(false); }} className={cx('block w-full border-b border-line-soft px-4 py-3 text-left', cur?.id === d.id ? 'bg-blue/10' : 'hover:bg-white/[0.02]')}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] text-fg">{byId(d.companyId).name}</span>
                    <span className="num text-[10.5px] text-dim">{d.created}</span>
                  </div>
                  <div className="truncate text-[11.5px] text-muted">{d.subject}</div>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <Panel
          title={cur ? `Borrador para ${byId(cur.companyId).name}` : 'Selecciona un email'}
          icon={Mail}
          actions={cur && <Badge tone={cur.status === 'pendiente' ? 'amber' : cur.status === 'aprobado' ? 'green' : 'muted'}>{cur.status === 'pendiente' ? 'Espera tu aprobación' : cur.status === 'aprobado' ? 'Aprobado' : 'Descartado'}</Badge>}
        >
          {!cur ? (
            <div className="py-16 text-center text-[12.5px] text-muted">No hay ningún borrador en esta pestaña.</div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-2 text-[12px] sm:grid-cols-[90px_1fr]">
                <span className="label pt-1">Para</span><span className="text-fg/90">{cur.to}</span>
                <span className="label pt-1">Empresa</span>
                <button onClick={() => openDossier(cur.companyId)} className="text-left text-cyan hover:underline">{byId(cur.companyId).name} · ver ficha</button>
                <span className="label pt-1">Asunto</span>
                {edit ? <input value={cur.subject} onChange={(e) => updateDraft(cur.id, { subject: e.target.value })} className={inputCls} /> : <span className="text-fg">{cur.subject}</span>}
              </div>
              {edit ? (
                <textarea value={cur.body} onChange={(e) => updateDraft(cur.id, { body: e.target.value })} rows={14} className={cx(inputCls, 'resize-y text-[13px] leading-relaxed')} />
              ) : (
                <div className="whitespace-pre-wrap border border-line-soft bg-ink/40 p-4 text-[13px] leading-relaxed text-fg/90">{cur.body}</div>
              )}

              {cur.status === 'pendiente' && (
                <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
                  <Btn variant="primary" icon={Check} onClick={() => approve(cur)} className="!border-green !bg-green/90 !text-ink">Aprobar</Btn>
                  <Btn variant="outline" icon={Pencil} onClick={() => setEdit((e) => !e)}>{edit ? 'Terminar edición' : 'Editar'}</Btn>
                  <Btn variant="outline" icon={Copy} onClick={() => copy(cur)}>Copiar</Btn>
                  <Btn variant="ghost" icon={X} onClick={() => discard(cur)} className="hover:!text-red">Descartar</Btn>
                  <span className="ml-auto flex items-center gap-1.5 text-[11px] text-dim"><Lock size={11} /> Nada sale sin tu clic</span>
                </div>
              )}
              {cur.status === 'aprobado' && (
                <div className="flex flex-wrap items-center gap-2 border border-green/30 bg-green/[0.05] p-3 text-[12px] text-green">
                  <Check size={14} /> Aprobado por ti. En la demo no se envía. En la versión real, n8n lo enviaría solo después de este clic.
                  <Btn variant="ghost" icon={Copy} onClick={() => copy(cur)} className="ml-auto">Copiar</Btn>
                </div>
              )}
              {cur.status === 'descartado' && (
                <Btn variant="outline" icon={RotateCcw} onClick={() => { updateDraft(cur.id, { status: 'pendiente' }); setTab('pendiente'); }}>Recuperar borrador</Btn>
              )}
            </div>
          )}
        </Panel>
      </div>

      <DemoNote>Las personas y empresas son ficticias y no tienen email real, así que nada puede salir de aquí. Copiar sí funciona: puedes pegar el texto en tu correo.</DemoNote>
    </div>
  );
}
