import { useState } from 'react';
import { Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Swords, Check, Minus, Lightbulb, Shield } from 'lucide-react';
import { COMPETITORS, SERVICES } from '../data/demo';
import { Badge, DemoNote, Panel, ViewHeader, cx } from '../components/ui';
import { TOOLTIP } from '../components/charts';

const DIMS = [
  { k: 'digital', label: 'Digital presence' },
  { k: 'aiDepth', label: 'AI depth' },
  { k: 'speed', label: 'Speed' },
  { k: 'nicheFocus', label: 'Niche focus' },
] as const;

export default function CompetitorIntel() {
  const [cmp, setCmp] = useState(COMPETITORS[1].name);
  const self = COMPETITORS[0];
  const other = COMPETITORS.find((c) => c.name === cmp)!;
  const radar = [...DIMS.map((d) => ({ k: d.label, a: self[d.k], b: other[d.k] })), { k: 'Price (lower = better)', a: 100 - self.priceLevel * 25, b: 100 - other.priceLevel * 25 }];

  return (
    <div>
      <ViewHeader code="06" title="Competitor Intelligence" subtitle="Who else is selling to the same companies, what they offer, and where JPA LABS can win." />
      <div className="mb-5"><DemoNote>Competitors are fictional agencies created for this demo.</DemoNote></div>

      <Panel title="Comparison table" icon={Swords} bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-[12px]">
            <thead className="border-b border-line bg-ink/40">
              <tr>
                <th className="label px-3 py-2.5 text-left font-normal">Company</th>
                <th className="label px-3 py-2.5 text-left font-normal">Positioning</th>
                {SERVICES.map((s) => <th key={s} className="label px-1.5 py-2.5 text-center font-normal [writing-mode:vertical-rl] rotate-180">{s}</th>)}
                <th className="label px-3 py-2.5 text-left font-normal">Price</th>
                <th className="label px-3 py-2.5 text-left font-normal">Differentiator</th>
              </tr>
            </thead>
            <tbody>
              {COMPETITORS.map((c) => (
                <tr key={c.name} onClick={() => !c.self && setCmp(c.name)} className={cx('border-b border-line-soft', c.self ? 'bg-green/[0.05]' : 'cursor-pointer hover:bg-white/[0.02]', cmp === c.name && 'bg-blue/[0.08]')}>
                  <td className="px-3 py-2.5"><div className={c.self ? 'font-semibold text-green' : 'text-fg'}>{c.name}</div><div className="text-[11px] text-dim">{c.hq}</div></td>
                  <td className="max-w-[220px] px-3 py-2.5 text-muted">{c.positioning}</td>
                  {SERVICES.map((s) => (
                    <td key={s} className="px-1.5 py-2.5 text-center">{c.services.includes(s) ? <Check size={13} className={cx('mx-auto', c.self ? 'text-green' : 'text-cyan')} /> : <Minus size={12} className="mx-auto text-line" />}</td>
                  ))}
                  <td className="num px-3 py-2.5 text-fg">{'●'.repeat(c.priceLevel)}<span className="text-line">{'●'.repeat(3 - c.priceLevel)}</span></td>
                  <td className="max-w-[200px] px-3 py-2.5 text-muted">{c.differentiator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={`JPA LABS vs. ${other.name.replace(' (fictional)', '')}`} icon={Shield} actions={
          <select value={cmp} onChange={(e) => setCmp(e.target.value)} className="border border-line bg-ink px-2 py-1 text-[11.5px] text-fg outline-none">
            {COMPETITORS.filter((c) => !c.self).map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
        }>
          <div className="h-[300px]">
            <ResponsiveContainer>
              <RadarChart data={radar} outerRadius="70%">
                <PolarGrid stroke="#202B38" />
                <PolarAngleAxis dataKey="k" tick={{ fill: '#8A98A9', fontSize: 10.5, fontFamily: 'JetBrains Mono' }} />
                <Radar name="JPA LABS" dataKey="a" stroke="#18D69B" fill="#18D69B" fillOpacity={0.18} strokeWidth={1.5} />
                <Radar name={other.name} dataKey="b" stroke="#168BFF" fill="#168BFF" fillOpacity={0.12} strokeWidth={1.5} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#8A98A9' }} />
                <Tooltip {...TOOLTIP} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Detected opportunities" icon={Lightbulb}>
          <div className="space-y-3">
            {COMPETITORS.filter((c) => !c.self).map((c) => (
              <div key={c.name} className={cx('border p-3', c.name === cmp ? 'border-cyan/40 bg-cyan/[0.04]' : 'border-line-soft')}>
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-fg">{c.name}</span>
                  <Badge tone="red">Weakness</Badge>
                </div>
                <div className="mt-1 text-[12px] text-muted">{c.weakness}</div>
                <div className="mt-2 text-[12px] text-green">
                  → {c.aiDepth < 50 ? 'Win with AI agents and automation they cannot deliver.' : c.nicheFocus < 50 ? 'Win with niche expertise and ready-made playbooks.' : c.priceLevel === 3 ? 'Win on speed and SME-friendly pricing.' : 'Win by bundling analysis, automation and content.'}
                </div>
              </div>
            ))}
            <div className="border border-green/40 bg-green/[0.05] p-3">
              <div className="label mb-1 text-green">Competitive advantage</div>
              <div className="text-[12.5px] text-fg">{self.differentiator}. One team covers diagnosis, AI, automation and content, so the client never coordinates three agencies.</div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
