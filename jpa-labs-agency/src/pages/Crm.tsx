import { leads } from '../data/mock';
import { Card, Kpi, Mono, PageHead, eur, fdate } from '../components/ui';
import type { Lead } from '../data/types';

const stages: { id: Lead['stage']; label: string; color: string }[] = [
  { id: 'nuevo', label: 'Nuevo', color: '#a9a6a0' },
  { id: 'contactado', label: 'Contactado', color: '#60a5fa' },
  { id: 'propuesta', label: 'Propuesta', color: '#c084fc' },
  { id: 'negociación', label: 'Negociación', color: '#f59e0b' },
  { id: 'ganado', label: 'Ganado', color: '#34d399' },
  { id: 'perdido', label: 'Perdido', color: '#f87171' },
];

export function Crm() {
  const open = leads.filter((l) => !['ganado', 'perdido'].includes(l.stage));
  const won = leads.filter((l) => l.stage === 'ganado');
  return (
    <div className="page">
      <PageHead title="CRM" desc="Embudo comercial gestionado por Leo y Grace. Oportunidades ficticias para la demo." />
      <div className="grid g-4">
        <Kpi label="Pipeline abierto" value={eur(open.reduce((s, l) => s + l.value, 0))} trend={12} />
        <Kpi label="Oportunidades abiertas" value={String(open.length)} hint="En las 4 primeras fases" />
        <Kpi label="Ganadas este mes" value={eur(won.reduce((s, l) => s + l.value, 0))} hint={`${won.length} cliente nuevo`} />
        <Kpi label="Tasa de cierre" value="31 %" trend={4} />
      </div>
      <div className="kanban mt" style={{ gridTemplateColumns: 'repeat(6, minmax(210px, 1fr))' }}>
        {stages.map((s) => {
          const items = leads.filter((l) => l.stage === s.id);
          return (
            <div key={s.id} className="kcol">
              <h4><span className="status-dot" style={{ background: s.color }} />{s.label}</h4>
              <div className="faint" style={{ marginTop: -6, marginBottom: 10 }}>{eur(items.reduce((a, l) => a + l.value, 0))}</div>
              {items.map((l) => (
                <div key={l.id} className="kcard">
                  <div className="t">{l.company}</div>
                  <div className="faint">{l.contact} · {l.source}</div>
                  <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
                    <b>{eur(l.value)}</b>
                    <div className="row" style={{ gap: 6 }}><span className="faint">{fdate(l.lastTouch)}</span><Mono id={l.ownerId} status={false} /></div>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <Card title="Fuentes de captación" className="mt">
        <div className="grid g-4">
          {['Recomendación', 'Web', 'Instagram', 'LinkedIn', 'TikTok', 'Evento'].map((src) => {
            const n = leads.filter((l) => l.source === src).length;
            return <div key={src} className="row" style={{ justifyContent: 'space-between' }}><span className="muted">{src}</span><b>{n}</b></div>;
          })}
        </div>
      </Card>
    </div>
  );
}
