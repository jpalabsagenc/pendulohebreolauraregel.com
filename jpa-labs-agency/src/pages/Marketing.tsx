import { useLookups, useStore } from '../store/AppStore';
import { Card, Empty, Kpi, MiniBars, PageHead, Person, Progress, Tone, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Campaign } from '../data/types';

const campaignFields: Field[] = [
  { key: 'name', label: 'Campaña', type: 'text', required: true, wide: true },
  { key: 'clientId', label: 'Cliente', type: 'client', placeholder: 'JPA Labs (marca propia)' },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'channels', label: 'Canales', type: 'text', placeholder: 'Instagram · Google Ads' },
  { key: 'budget', label: 'Inversión (€)', type: 'number', min: 0 },
  { key: 'start', label: 'Inicio', type: 'date' },
  { key: 'end', label: 'Fin', type: 'date' },
  { key: 'status', label: 'Estado', type: 'select', options: ['planificación', 'en curso', 'revisión', 'entregado', 'en pausa'] },
  { key: 'progress', label: 'Avance (%)', type: 'number', min: 0, max: 100 },
  { key: 'notes', label: 'Objetivos y notas', type: 'textarea' },
];

/** Últimos 6 meses (etiqueta y prefijo AAAA-MM). */
export function lastMonths(n = 6) {
  const out: { label: string; key: string }[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ label: x.toLocaleDateString('es-ES', { month: 'short' }).replace('.', ''), key: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}` });
  }
  return out;
}

export function Marketing() {
  const { data } = useStore();
  const { clientById } = useLookups();
  const ed = useEditor<Campaign>({
    col: 'campaigns',
    noun: 'campaña',
    fields: campaignFields,
    blank: () => ({ name: '', clientId: '', ownerId: 'maya', channels: '', budget: 0, progress: 0, status: 'planificación', start: today(), end: today(), notes: '' }),
    prefix: 'cp',
  });
  const active = data.campaigns.filter((c) => c.status === 'en curso' || c.status === 'revisión');
  const pending = data.content.filter((c) => c.status === 'pendiente aprobación');
  const months = lastMonths();
  const leadsBy = (paid: boolean) =>
    months.map((m) => data.leads.filter((l) => l.lastTouch?.startsWith(m.key) && ['Instagram', 'TikTok', 'Facebook', 'Google'].includes(l.source) === paid).length);

  return (
    <div className="page">
      <PageHead
        title="Marketing"
        desc="Estrategia y campañas del departamento de Maya. Toca una campaña para editarla."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva campaña</button>}
      />
      <div className="grid g-4">
        <Kpi label="Campañas activas" value={String(active.length)} />
        <Kpi label="Inversión activa" value={eur(active.reduce((s, c) => s + (c.budget || 0), 0))} />
        <Kpi label="Contenido por aprobar" value={String(pending.length)} />
        <Kpi label="Oportunidades abiertas" value={String(data.leads.filter((l) => !['ganado', 'perdido'].includes(l.stage)).length)} hint="En el CRM" />
      </div>
      <div className="grid g-3 mt">
        <Card title="Campañas" className="span-2">
          {data.campaigns.length === 0 ? (
            <Empty text="No hay campañas. Crea la primera (puede ser para tu propia marca)." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Crear campaña</button>} />
          ) : (
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Campaña</th><th>Responsable</th><th>Canales</th><th>Inversión</th><th>Avance</th><th>Estado</th></tr></thead>
                <tbody>
                  {data.campaigns.map((c) => (
                    <tr key={c.id} className="click" onClick={() => ed.openEdit(c)}>
                      <td><b>{c.name}</b><div className="faint">{clientById[c.clientId]?.name ?? 'JPA Labs'}</div></td>
                      <td><Person id={c.ownerId} /></td>
                      <td className="muted">{c.channels || '—'}</td>
                      <td>{c.budget ? eur(c.budget) : '—'}</td>
                      <td style={{ minWidth: 110 }}><Progress value={c.progress} /></td>
                      <td><Tone v={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Pendiente de aprobar">
          {pending.map((c) => (
            <div key={c.id} className="list-item">
              <div style={{ flex: 1 }}><b>{c.title}</b><div className="faint">{clientById[c.clientId]?.name ?? 'JPA Labs'} · {fdate(c.date)}</div></div>
              <a className="btn sm" href="#/calendario">Revisar</a>
            </div>
          ))}
          {pending.length === 0 && <div className="empty">Nada pendiente.</div>}
        </Card>
      </div>
      <Card title="Oportunidades por mes" sub="Según el último contacto registrado en el CRM" className="mt">
        <MiniBars
          labels={months.map((m) => m.label)}
          series={[
            { name: 'Orgánico', color: '#d4d4d6', values: leadsBy(false) },
            { name: 'Redes y anuncios', color: '#a7744f', values: leadsBy(true) },
          ]}
        />
      </Card>
      {ed.modal}
    </div>
  );
}
