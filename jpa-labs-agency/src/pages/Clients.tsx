import { useState } from 'react';
import { useStore } from '../store/AppStore';
import { Card, Empty, Kpi, PageHead, Tone, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Client } from '../data/types';

export const clientFields: Field[] = [
  { key: 'name', label: 'Nombre de la empresa', type: 'text', required: true },
  { key: 'sector', label: 'Sector', type: 'text', placeholder: 'Cosmética, hostelería…' },
  { key: 'contact', label: 'Persona de contacto', type: 'text' },
  { key: 'city', label: 'Ciudad', type: 'text' },
  { key: 'email', label: 'Correo', type: 'email' },
  { key: 'phone', label: 'Teléfono', type: 'tel' },
  { key: 'monthly', label: 'Cuota mensual (€)', type: 'number', min: 0 },
  { key: 'since', label: 'Cliente desde', type: 'date' },
  { key: 'health', label: 'Salud de la relación', type: 'select', options: ['excelente', 'buena', 'en riesgo'] },
  { key: 'notes', label: 'Notas', type: 'textarea' },
];

export const blankClient = (): Omit<Client, 'id'> => ({ name: '', sector: '', city: '', contact: '', since: today(), monthly: 0, health: 'buena', email: '', phone: '', notes: '' });

export function Clients() {
  const { data, isDemo } = useStore();
  const clients = data.clients;
  const [sel, setSel] = useState<string | null>(null);
  const ed = useEditor<Client>({ col: 'clients', noun: 'cliente', fields: clientFields, blank: blankClient, prefix: 'c', onSaved: (c) => setSel(c.id) });
  const c = clients.find((x) => x.id === sel) ?? clients[0];
  const projs = c ? data.projects.filter((p) => p.clientId === c.id) : [];
  const activeProjects = data.projects.filter((p) => p.clientId && p.status !== 'entregado').length;

  return (
    <div className="page">
      <PageHead
        title="Clientes"
        desc={isDemo ? 'Cartera de clientes ficticia con su cuota mensual, salud de la relación y proyectos.' : 'Tu cartera de clientes: cuota mensual, salud de la relación y proyectos.'}
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nuevo cliente</button>}
      />
      <div className="grid g-4">
        <Kpi label="Clientes" value={String(clients.length)} />
        <Kpi label="Ingresos recurrentes" value={eur(clients.reduce((s, x) => s + (x.monthly || 0), 0))} hint="Al mes" />
        <Kpi label="En riesgo" value={String(clients.filter((x) => x.health === 'en riesgo').length)} hint="Requieren seguimiento" />
        <Kpi label="Proyectos activos" value={String(activeProjects)} hint="De clientes" />
      </div>
      {clients.length === 0 ? (
        <Card className="mt">
          <Empty text="Todavía no tienes clientes. Da de alta el primero para asignarle proyectos, facturas y contenido." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Añadir cliente</button>} />
        </Card>
      ) : (
        <div className="grid g-3 mt">
          <Card title="Cartera" className="span-2">
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Cliente</th><th>Sector</th><th>Ciudad</th><th>Cuota</th><th>Salud</th></tr></thead>
                <tbody>
                  {clients.map((x) => (
                    <tr key={x.id} className="click" onClick={() => setSel(x.id)} style={x.id === c?.id ? { background: 'rgba(255,255,255,.04)' } : undefined}>
                      <td><b>{x.name}</b><div className="faint">{x.contact}</div></td>
                      <td className="muted">{x.sector}</td>
                      <td className="muted">{x.city}</td>
                      <td>{eur(x.monthly || 0)}</td>
                      <td><Tone v={x.health} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          {c && (
            <Card title={c.name} sub={<Tone v={c.health} />}>
              <div className="col">
                {(c.city || c.sector) && <div className="row muted"><Icon name="pin" size={15} /> {[c.city, c.sector].filter(Boolean).join(' · ')}</div>}
                {c.contact && <div className="row muted"><Icon name="employees" size={15} /> {c.contact}</div>}
                {c.email && <div className="row muted"><Icon name="send" size={15} /> <a href={`mailto:${c.email}`}>{c.email}</a></div>}
                {c.phone && <div className="row muted"><Icon name="chat" size={15} /> <a href={`tel:${c.phone}`}>{c.phone}</a></div>}
                {c.since && <div className="row muted"><Icon name="calendar" size={15} /> Cliente desde {fdate(c.since, { month: 'long', year: 'numeric' })}</div>}
                <div className="row muted"><Icon name="finance" size={15} /> {eur(c.monthly || 0)} / mes</div>
                {c.notes && <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>{c.notes}</div>}
              </div>
              <div className="sec-title mt">Proyectos</div>
              {projs.map((p) => <div key={p.id} className="list-item"><span style={{ flex: 1 }}>{p.name}</span><Tone v={p.status} /></div>)}
              {projs.length === 0 && <div className="faint">Sin proyectos.</div>}
              <div className="row mt" style={{ gap: 8 }}>
                <button className="btn sm" onClick={() => ed.openEdit(c)}><Icon name="settings" /> Editar</button>
                <a className="btn sm ghost" href="#/proyectos"><Icon name="projects" /> Proyectos</a>
              </div>
            </Card>
          )}
        </div>
      )}
      {ed.modal}
    </div>
  );
}
