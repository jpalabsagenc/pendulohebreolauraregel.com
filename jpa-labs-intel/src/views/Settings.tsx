import { useState } from 'react';
import { Settings, Target, Plug, ShieldCheck, Bell } from 'lucide-react';
import { SERVICES } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Field, Panel, ViewHeader, cx, inputCls } from '../components/ui';

const INTEGRATIONS = [
  { n: 'Registros mercantiles (Zefix, regionales)', s: 'Planificada' },
  { n: 'Lector de webs', s: 'Planificada' },
  { n: 'Claude API (agentes)', s: 'Planificada' },
  { n: 'Sincronizar CRM (HubSpot / Pipedrive)', s: 'Planificada' },
  { n: 'n8n (automatizaciones de Max)', s: 'Plantillas listas' },
  { n: 'Gmail · solo borradores + tu aprobación', s: 'Planificada' },
  { n: 'Calendario', s: 'Planificada' },
  { n: 'Supabase (base de datos)', s: 'Planificada' },
];

function Toggle({ on, set, label, hint }: { on: boolean; set: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button onClick={() => set(!on)} className="flex w-full items-center justify-between gap-4 border-b border-line-soft py-2.5 text-left last:border-0">
      <span><span className="block text-[12.5px] text-fg">{label}</span><span className="block text-[11px] text-muted">{hint}</span></span>
      <span className={cx('relative h-[18px] w-[34px] shrink-0 border transition-colors', on ? 'border-cyan/60 bg-cyan/20' : 'border-line bg-ink')}>
        <span className={cx('absolute top-[2px] h-3 w-3 transition-all', on ? 'left-[17px] bg-cyan' : 'left-[2px] bg-dim')} />
      </span>
    </button>
  );
}

export default function SettingsView() {
  const { toast } = useStore();
  const [svc, setSvc] = useState<string[]>(['Agentes de IA', 'Automatización', 'Contenido y redes sociales', 'Webs y aplicaciones']);
  const [approval, setApproval] = useState(true);
  const [hyp, setHyp] = useState(true);
  const [daily, setDaily] = useState(true);
  const [signals, setSignals] = useState(true);

  return (
    <div>
      <ViewHeader title="Configuración" subtitle="Tu cliente ideal, los servicios que ofreces, las reglas de seguridad y las integraciones." actions={<Btn variant="primary" onClick={() => toast('Configuración guardada para esta sesión', 'green')}>Guardar configuración</Btn>} />
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Cliente ideal" icon={Target}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Mercados"><input defaultValue="Suiza (todas las regiones) · España (fase 2)" className={inputCls} /></Field>
            <Field label="Tamaño de empresa"><input defaultValue="5 – 100 empleados" className={inputCls} /></Field>
            <Field label="Nichos prioritarios"><input defaultValue="Alquiler de coches de lujo, hostelería, clínicas" className={inputCls} /></Field>
            <Field label="Puntuación mínima de oportunidad"><input type="number" defaultValue={70} className={inputCls} /></Field>
            <Field label="Idiomas"><input defaultValue="DE · FR · IT · EN · ES" className={inputCls} /></Field>
            <Field label="Moneda"><input defaultValue="CHF" className={inputCls} /></Field>
          </div>
        </Panel>
        <Panel title="Servicios que ofreces (pulsa para activar/desactivar)" icon={Settings}>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => {
              const on = svc.includes(s);
              return (
                <button key={s} onClick={() => setSvc((l) => (on ? l.filter((x) => x !== s) : [...l, s]))} className={cx('border px-2.5 py-1.5 text-[12px] transition-colors', on ? 'border-cyan/60 bg-cyan/[0.08] text-cyan' : 'border-line text-muted hover:text-fg')}>{s}</button>
              );
            })}
          </div>
          <p className="mt-3 text-[11.5px] text-dim">La sección Oportunidades solo recomienda los servicios activos.</p>
        </Panel>
        <Panel title="Reglas de seguridad" icon={ShieldCheck}>
          <Toggle on={true} set={() => toast('Esta regla está bloqueada: Max nunca envía nada sin tu aprobación', 'amber')} label="🔒 Max nunca escribe ni envía nada sin tu aprobación" hint="Solo busca, analiza, informa y redacta borradores. Regla bloqueada, no se puede desactivar." />
          <Toggle on={approval} set={setApproval} label="Aprobación humana antes de contactar a nadie" hint="Los agentes redactan; una persona revisa y envía. Recomendado: siempre activado." />
          <Toggle on={hyp} set={setHyp} label="Marcar las hipótesis por separado" hint="Nunca presentar una suposición como un hecho verificado." />
          <Toggle on={true} set={() => toast('Las reglas de protección de datos no se pueden desactivar', 'amber')} label="Cumplir nDSG / RGPD y normas anti-spam" hint="Sin envíos masivos; se respeta la baja; nunca se inventan datos de contacto." />
        </Panel>
        <Panel title="Avisos" icon={Bell}>
          <Toggle on={daily} set={setDaily} label="Resumen diario" hint="Cada mañana a las 08:00." />
          <Toggle on={signals} set={setSignals} label="Señales de compra muy relevantes" hint="Relevancia de 85 o más." />
        </Panel>
        <Panel title="Integraciones" icon={Plug} className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {INTEGRATIONS.map((i) => (
              <div key={i.n} className="flex items-center justify-between border border-line-soft px-3 py-2.5">
                <span className="text-[12.5px] text-fg">{i.n}</span>
                <Badge tone="amber">{i.s}</Badge>
              </div>
            ))}
          </div>
          <div className="mt-3"><DemoNote>Ninguna integración está conectada en esta demo. Todas aparecen como «Planificada» para que quede claro que aún no funcionan.</DemoNote></div>
        </Panel>
      </div>
    </div>
  );
}
