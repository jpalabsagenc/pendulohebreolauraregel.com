import { useState } from 'react';
import { clients, projects } from '../data/mock';
import { Card, Kpi, PageHead, Tone, eur, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

export function Clients() {
  const [sel, setSel] = useState(clients[0].id);
  const c = clients.find((x) => x.id === sel)!;
  const projs = projects.filter((p) => p.clientId === sel);
  return (
    <div className="page">
      <PageHead title="Clientes" desc="Cartera de clientes ficticia con su cuota mensual, salud de la relación y proyectos." />
      <div className="grid g-4">
        <Kpi label="Clientes activos" value={String(clients.length)} trend={16} />
        <Kpi label="Ingresos recurrentes" value={eur(clients.reduce((s, x) => s + x.monthly, 0))} hint="Al mes" />
        <Kpi label="En riesgo" value={String(clients.filter((x) => x.health === 'en riesgo').length)} hint="Seguimiento de Grace" />
        <Kpi label="Satisfacción" value="4,8 / 5" hint="Encuesta simulada" />
      </div>
      <div className="grid g-3 mt">
        <Card title="Cartera" className="span-2">
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Cliente</th><th>Sector</th><th>Ciudad</th><th>Cuota</th><th>Salud</th></tr></thead>
              <tbody>
                {clients.map((x) => (
                  <tr key={x.id} className="click" onClick={() => setSel(x.id)} style={x.id === sel ? { background: 'rgba(255,255,255,.04)' } : undefined}>
                    <td><b>{x.name}</b><div className="faint">{x.contact}</div></td>
                    <td className="muted">{x.sector}</td>
                    <td className="muted">{x.city}</td>
                    <td>{eur(x.monthly)}</td>
                    <td><Tone v={x.health} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title={c.name} sub={<Tone v={c.health} />}>
          <div className="col">
            <div className="row muted"><Icon name="pin" size={15} /> {c.city} · {c.sector}</div>
            <div className="row muted"><Icon name="employees" size={15} /> {c.contact}</div>
            <div className="row muted"><Icon name="calendar" size={15} /> Cliente desde {fdate(c.since, { month: 'long', year: 'numeric' })}</div>
            <div className="row muted"><Icon name="finance" size={15} /> {eur(c.monthly)} / mes</div>
          </div>
          <div className="sec-title mt">Proyectos</div>
          {projs.map((p) => <div key={p.id} className="list-item"><span style={{ flex: 1 }}>{p.name}</span><Tone v={p.status} /></div>)}
          {projs.length === 0 && <div className="faint">Sin proyectos activos.</div>}
        </Card>
      </div>
    </div>
  );
}
