import { useState } from 'react';
import { Settings, Target, Plug, ShieldCheck, Bell } from 'lucide-react';
import { SERVICES } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Field, Panel, ViewHeader, cx, inputCls } from '../components/ui';

const INTEGRATIONS = [
  { n: 'Business registries (Zefix, regional)', s: 'Planned' },
  { n: 'Website crawler', s: 'Planned' },
  { n: 'Claude API (agents)', s: 'Planned' },
  { n: 'CRM sync (HubSpot / Pipedrive)', s: 'Planned' },
  { n: 'Email & calendar', s: 'Planned' },
  { n: 'Supabase (data store)', s: 'Planned' },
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
  const [svc, setSvc] = useState<string[]>(['AI Agents', 'Business Automation', 'Content & Social Media', 'Websites & Applications']);
  const [approval, setApproval] = useState(true);
  const [hyp, setHyp] = useState(true);
  const [daily, setDaily] = useState(true);
  const [signals, setSignals] = useState(true);

  return (
    <div>
      <ViewHeader code="13" title="Settings" subtitle="Ideal customer profile, services offered, guardrails and integrations." actions={<Btn variant="primary" onClick={() => toast('Settings saved for this session', 'green')}>Save settings</Btn>} />
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Ideal customer profile" icon={Target}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Markets"><input defaultValue="Switzerland (all regions) · Spain (phase 2)" className={inputCls} /></Field>
            <Field label="Company size"><input defaultValue="5 – 100 employees" className={inputCls} /></Field>
            <Field label="Priority niches"><input defaultValue="Luxury car rental, hospitality, clinics" className={inputCls} /></Field>
            <Field label="Minimum opportunity score"><input type="number" defaultValue={70} className={inputCls} /></Field>
            <Field label="Languages"><input defaultValue="DE · FR · IT · EN · ES" className={inputCls} /></Field>
            <Field label="Currency"><input defaultValue="CHF" className={inputCls} /></Field>
          </div>
        </Panel>
        <Panel title="Services offered" icon={Settings}>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => {
              const on = svc.includes(s);
              return (
                <button key={s} onClick={() => setSvc((l) => (on ? l.filter((x) => x !== s) : [...l, s]))} className={cx('border px-2.5 py-1.5 text-[12px] transition-colors', on ? 'border-cyan/60 bg-cyan/[0.08] text-cyan' : 'border-line text-muted hover:text-fg')}>{s}</button>
              );
            })}
          </div>
          <p className="mt-3 text-[11.5px] text-dim">The Opportunity Engine only recommends active services.</p>
        </Panel>
        <Panel title="Guardrails" icon={ShieldCheck}>
          <Toggle on={approval} set={setApproval} label="Human approval before any outreach" hint="Agents draft; a person reviews and sends. Recommended: always on." />
          <Toggle on={hyp} set={setHyp} label="Label hypotheses separately" hint="Never present inferred findings as verified facts." />
          <Toggle on={true} set={() => toast('Data-protection rules cannot be disabled', 'amber')} label="Respect nDSG / GDPR and anti-spam rules" hint="No bulk messaging; opt-out honoured; no invented contact data." />
        </Panel>
        <Panel title="Notifications" icon={Bell}>
          <Toggle on={daily} set={setDaily} label="Daily intelligence briefing" hint="Every morning at 08:00." />
          <Toggle on={signals} set={setSignals} label="High-relevance buying signals" hint="Relevance 85 or higher." />
        </Panel>
        <Panel title="Integrations" icon={Plug} className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {INTEGRATIONS.map((i) => (
              <div key={i.n} className="flex items-center justify-between border border-line-soft px-3 py-2.5">
                <span className="text-[12.5px] text-fg">{i.n}</span>
                <Badge tone="amber">{i.s}</Badge>
              </div>
            ))}
          </div>
          <div className="mt-3"><DemoNote>No integration is connected in this demo. Each one is listed as planned so nothing implies a live connection.</DemoNote></div>
        </Panel>
      </div>
    </div>
  );
}
