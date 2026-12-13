import { useState } from 'react';
import { Workflow, Link2, Zap, Copy, Lock, ListChecks, Radio, Trash2, ArrowRight, Clock, Mail, UserCheck, Send, Building2 } from 'lucide-react';
import { useStore } from '../store';
import { useN8n, EVENT_INFO, type N8nEvent } from '../lib/n8n';
import { Badge, Btn, DemoNote, Panel, ViewHeader, cx, inputCls } from '../components/ui';
import eventosJson from '../../n8n/max-eventos.json?raw';
import informeJson from '../../n8n/max-informe-diario.json?raw';

const TEMPLATES = [
  { name: 'Informe diario a las 08:00', file: 'max-informe-diario.json', json: informeJson, icon: Clock, what: 'Cada día laborable prepara el informe y te lo manda SOLO a tu email. No contacta a nadie.' },
  { name: 'Eventos de Max: borradores y aprobación', file: 'max-eventos.json', json: eventosJson, icon: Mail, what: 'Recibe los avisos de Max. Borrador → crea un BORRADOR en Gmail. Aprobado por ti → solo entonces se puede enviar.' },
];

const FLOW = [
  { icon: Building2, t: 'Max encuentra', d: 'empresas y lo que necesitan' },
  { icon: Mail, t: 'Max redacta', d: 'el email para pedir reunión' },
  { icon: UserCheck, t: 'Tú apruebas', d: 'o editas, o descartas' },
  { icon: Send, t: 'n8n envía', d: 'solo lo que has aprobado' },
];

export default function Automations() {
  const { toast } = useStore();
  const n8n = useN8n();
  const [url, setUrl] = useState(n8n.url);
  const valid = /^https?:\/\/.+/.test(url.trim());

  function save() {
    if (url.trim() && !valid) { toast('La dirección debe empezar por https://', 'amber'); return; }
    n8n.setUrl(url);
    toast(url.trim() ? 'Webhook guardado en este navegador.' : 'Webhook borrado.', 'green');
  }
  function copy(json: string, name: string) {
    navigator.clipboard?.writeText(json).then(
      () => toast(`Flujo «${name}» copiado. En n8n: menú ⋯ → Import from clipboard (o pega con Ctrl+V en el lienzo).`, 'green'),
      () => toast('No se pudo copiar aquí.', 'amber'),
    );
  }

  return (
    <div className="space-y-5">
      <ViewHeader title="Automatizaciones n8n" subtitle="Conecta Max con n8n para que el informe, los borradores y el seguimiento funcionen solos, siempre con tu aprobación." />

      <section className="border border-cyan/20 bg-surface/60 p-4">
        <div className="label mb-3 text-cyan">Cómo funcionará el sistema automático</div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map((f, i) => (
            <div key={f.t} className="relative flex items-center gap-3 border border-line-soft bg-ink/40 p-3">
              <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center border', i === 2 ? 'border-green/60 bg-green/10 text-green' : 'border-cyan/40 bg-cyan/[0.06] text-cyan')}><f.icon size={16} /></span>
              <span><span className="block text-[13px] text-fg">{f.t}</span><span className="block text-[11.5px] text-muted">{f.d}</span></span>
              {i < FLOW.length - 1 && <ArrowRight size={14} className="absolute -right-[11px] top-1/2 z-10 hidden -translate-y-1/2 bg-ink text-dim lg:block" />}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-[11.5px] text-green"><Lock size={12} /> El paso 3 no se puede saltar: sin tu aprobación, n8n no recibe la orden de enviar.</div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="1 · Conectar tu n8n" icon={Link2} actions={<Badge tone={n8n.url ? 'green' : 'muted'}>{n8n.url ? 'Webhook guardado' : 'Sin conectar'}</Badge>}>
          <div className="space-y-3">
            <label className="block">
              <span className="label">Dirección del webhook de n8n</span>
              <div className="mt-1.5 flex gap-2">
                <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://tu-n8n.com/webhook/jpa-max" className={cx(inputCls, 'min-w-0 flex-1 text-[14px]')} />
                <Btn variant="primary" onClick={save}>Guardar</Btn>
              </div>
            </label>
            <button onClick={() => n8n.setOn(!n8n.on)} className="flex w-full items-center justify-between gap-4 border border-line-soft p-2.5 text-left">
              <span><span className="block text-[12.5px] text-fg">Mandar los avisos de Max a n8n automáticamente</span><span className="block text-[11px] text-muted">Apagado: solo se guardan en el registro de abajo.</span></span>
              <span className={cx('relative h-[18px] w-[34px] shrink-0 border transition-colors', n8n.on ? 'border-cyan/60 bg-cyan/20' : 'border-line bg-ink')}>
                <span className={cx('absolute top-[2px] h-3 w-3 transition-all', n8n.on ? 'left-[17px] bg-cyan' : 'left-[2px] bg-dim')} />
              </span>
            </button>
            <Btn variant="outline" icon={Zap} disabled={!n8n.url} onClick={() => { n8n.emit('prueba.conexion', { mensaje: 'Hola desde Max' }, true); toast('Evento de prueba lanzado. Mira el resultado en el registro.', 'cyan'); }}>
              Enviar evento de prueba
            </Btn>
            <p className="text-[11.5px] leading-relaxed text-dim">
              La dirección se guarda solo en este navegador. Dentro de Claude el visor bloquea las conexiones externas, así que la prueba fallará aquí; funciona al abrir la demo en tu navegador.
            </p>
          </div>
        </Panel>

        <Panel title="2 · Flujos listos para importar" icon={Workflow}>
          <div className="space-y-3">
            {TEMPLATES.map((t) => (
              <div key={t.file} className="border border-line-soft p-3">
                <div className="flex items-start gap-3">
                  <t.icon size={16} className="mt-0.5 text-cyan" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] text-fg">{t.name}</div>
                    <div className="text-[11.5px] text-muted">{t.what}</div>
                    <div className="mt-1 font-mono text-[10.5px] text-dim">n8n/{t.file}</div>
                  </div>
                  <Btn variant="outline" icon={Copy} onClick={() => copy(t.json, t.name)}>Copiar</Btn>
                </div>
              </div>
            ))}
            <ol className="list-decimal space-y-1 pl-4 text-[12px] text-muted">
              <li>En n8n, crea un flujo nuevo y pega el JSON copiado.</li>
              <li>Conecta tu cuenta de Gmail en los nodos de Gmail (tus credenciales se quedan en n8n).</li>
              <li>Activa el flujo y copia la «Production URL» del nodo Webhook.</li>
              <li>Pégala arriba, en «Dirección del webhook», y pulsa Guardar.</li>
            </ol>
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title="Avisos que Max puede mandar" icon={Radio}>
          <div className="divide-y divide-line-soft">
            {(Object.keys(EVENT_INFO) as N8nEvent[]).map((e) => (
              <div key={e} className="flex items-start gap-3 py-2.5">
                <span className={cx('mt-1 h-2 w-2 shrink-0', EVENT_INFO[e].sends ? 'bg-green' : 'bg-cyan/60')} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="text-[12.5px] text-fg">{EVENT_INFO[e].label}</span><code className="font-mono text-[10.5px] text-dim">{e}</code></div>
                  <div className="text-[11.5px] text-muted">{EVENT_INFO[e].what}</div>
                </div>
                {EVENT_INFO[e].sends && <Badge tone="green">Requiere tu clic</Badge>}
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Registro en directo" icon={ListChecks} actions={n8n.log.length > 0 && <Btn variant="ghost" icon={Trash2} onClick={n8n.clearLog}>Vaciar</Btn>}>
          {n8n.log.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-muted">Aún no hay avisos. Pídele a Max un email o aprueba uno en la bandeja y aparecerá aquí.</div>
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {n8n.log.map((l) => (
                <div key={l.id} className="border border-line-soft p-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="num text-[11px] text-dim">{l.time}</span>
                    <span className="text-[12.5px] text-fg">{EVENT_INFO[l.event].label}</span>
                    <Badge tone={l.result === 'enviado' ? 'green' : l.result === 'solo-registro' ? 'muted' : 'amber'}>{l.result === 'solo-registro' ? 'Solo registro' : l.result}</Badge>
                  </div>
                  <div className="mt-1 text-[11.5px] text-muted">{l.note}</div>
                  <pre className="mt-1.5 max-h-28 overflow-auto bg-ink/60 p-2 font-mono text-[10.5px] leading-relaxed text-dim">{JSON.stringify(l.payload, null, 2)}</pre>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <DemoNote>No hay ningún n8n conectado de serie. Los flujos son reales e importables, pero tendrás que conectarlos tú con tu cuenta. Así nada se activa sin tu permiso.</DemoNote>
    </div>
  );
}
