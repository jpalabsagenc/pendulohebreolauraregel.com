import { useStore } from '../store/AppStore';
import { Card, Empty, Kpi, Mono, PageHead, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Lead } from '../data/types';

const stages: { id: Lead['stage']; label: string; color: string }[] = [
  { id: 'nuevo', label: 'Nuevo', color: '#a9a6a0' },
  { id: 'contactado', label: 'Contactado', color: '#60a5fa' },
  { id: 'propuesta', label: 'Propuesta', color: '#c084fc' },
  { id: 'negociación', label: 'Negociación', color: '#f59e0b' },
  { id: 'ganado', label: 'Ganado', color: '#34d399' },
  { id: 'perdido', label: 'Perdido', color: '#f87171' },
];

const SOURCES = ['Recomendación', 'Web', 'Instagram', 'LinkedIn', 'TikTok', 'Facebook', 'Google', 'Evento', 'Llamada en frío', 'Otro'];

const leadFields: Field[] = [
  { key: 'company', label: 'Empresa', type: 'text', required: true },
  { key: 'contact', label: 'Contacto', type: 'text' },
  { key: 'stage', label: 'Fase', type: 'select', options: stages.map((s) => ({ value: s.id, label: s.label })) },
  { key: 'value', label: 'Valor estimado (€)', type: 'number', min: 0 },
  { key: 'source', label: 'Origen', type: 'select', options: SOURCES },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'lastTouch', label: 'Último contacto', type: 'date' },
  { key: 'notes', label: 'Notas', type: 'textarea' },
];

export function Crm() {
  const { data, put } = useStore();
  const leads = data.leads;
  const ed = useEditor<Lead>({
    col: 'leads',
    noun: 'oportunidad',
    fields: leadFields,
    blank: () => ({ company: '', contact: '', stage: 'nuevo', value: 0, ownerId: 'leo', source: 'Web', lastTouch: today(), notes: '' }),
    prefix: 'l',
  });
  const open = leads.filter((l) => !['ganado', 'perdido'].includes(l.stage));
  const won = leads.filter((l) => l.stage === 'ganado');
  const lost = leads.filter((l) => l.stage === 'perdido');
  const closeRate = won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : null;
  const move = (l: Lead, dir: 1 | -1) => {
    const i = stages.findIndex((s) => s.id === l.stage) + dir;
    if (i >= 0 && i < stages.length) put('leads', { ...l, stage: stages[i].id, lastTouch: today() });
  };

  return (
    <div className="page">
      <PageHead
        title="CRM"
        desc="Embudo comercial gestionado por Leo y Grace. Toca una oportunidad para editarla y usa las flechas para cambiarla de fase."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva oportunidad</button>}
      />
      <div className="grid g-4">
        <Kpi label="Pipeline abierto" value={eur(open.reduce((s, l) => s + (l.value || 0), 0))} />
        <Kpi label="Oportunidades abiertas" value={String(open.length)} hint="En las 4 primeras fases" />
        <Kpi label="Ganadas" value={eur(won.reduce((s, l) => s + (l.value || 0), 0))} hint={`${won.length} oportunidad${won.length === 1 ? '' : 'es'}`} />
        <Kpi label="Tasa de cierre" value={closeRate === null ? '—' : `${closeRate} %`} hint="Ganadas / cerradas" />
      </div>
      {leads.length === 0 && <Card className="mt"><Empty text="Tu embudo está vacío. Añade tu primera oportunidad de venta." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Añadir oportunidad</button>} /></Card>}
      <div className="kanban mt" style={{ gridTemplateColumns: 'repeat(6, minmax(210px, 1fr))' }}>
        {stages.map((s) => {
          const items = leads.filter((l) => l.stage === s.id);
          return (
            <div key={s.id} className="kcol">
              <h4><span className="status-dot" style={{ background: s.color }} />{s.label}</h4>
              <div className="faint" style={{ marginTop: -6, marginBottom: 10 }}>{eur(items.reduce((a, l) => a + (l.value || 0), 0))}</div>
              {items.map((l) => (
                <div key={l.id} className="kcard" onClick={() => ed.openEdit(l)} style={{ cursor: 'pointer' }}>
                  <div className="t">{l.company}</div>
                  <div className="faint">{[l.contact, l.source].filter(Boolean).join(' · ')}</div>
                  <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
                    <b>{eur(l.value || 0)}</b>
                    <div className="row" style={{ gap: 6 }}><span className="faint">{fdate(l.lastTouch)}</span><Mono id={l.ownerId} status={false} /></div>
                  </div>
                  <div className="row" style={{ marginTop: 8, justifyContent: 'flex-end', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <button className="btn sm ghost" disabled={s.id === 'nuevo'} onClick={() => move(l, -1)} aria-label="Fase anterior">←</button>
                    <button className="btn sm ghost" disabled={s.id === 'perdido'} onClick={() => move(l, 1)} aria-label="Fase siguiente">→</button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {leads.length > 0 && (
        <Card title="Fuentes de captación" className="mt">
          <div className="grid g-4">
            {SOURCES.filter((src) => leads.some((l) => l.source === src)).map((src) => (
              <div key={src} className="row" style={{ justifyContent: 'space-between' }}><span className="muted">{src}</span><b>{leads.filter((l) => l.source === src).length}</b></div>
            ))}
          </div>
        </Card>
      )}
      {ed.modal}
    </div>
  );
}
