import { content, clientById } from '../data/mock';
import { Card, Kpi, MiniBars, PageHead, Person, Progress, Tone, fdate } from '../components/ui';

const campaigns = [
  { name: 'Navidad Aurora Cosmetics', ownerId: 'maya', progress: 45, budget: '1.200 €', channels: 'Instagram · TikTok', state: 'en curso' },
  { name: 'Captación Gimnasio Atlas', ownerId: 'maya', progress: 20, budget: '600 €', channels: 'Instagram · Google', state: 'planificación' },
  { name: 'Marca personal JPA Labs', ownerId: 'olivia', progress: 60, budget: '—', channels: 'LinkedIn · Blog', state: 'en curso' },
  { name: 'Reputación Horizonte', ownerId: 'sofia', progress: 35, budget: '300 €', channels: 'Google · Facebook', state: 'revisión' },
];

export function Marketing() {
  return (
    <div className="page">
      <PageHead title="Marketing" desc="Estrategia y campañas del departamento de Maya. Las métricas de alcance y conversión son ficticias." />
      <div className="grid g-4">
        <Kpi label="Campañas activas" value="4" />
        <Kpi label="Alcance mensual" value="212 k" trend={9} />
        <Kpi label="Leads generados" value="38" trend={14} />
        <Kpi label="Coste por lead" value="11,40 €" trend={-6} />
      </div>
      <div className="grid g-3 mt">
        <Card title="Campañas" className="span-2">
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Campaña</th><th>Responsable</th><th>Canales</th><th>Inversión</th><th>Avance</th><th>Estado</th></tr></thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.name}>
                    <td><b>{c.name}</b></td>
                    <td><Person id={c.ownerId} /></td>
                    <td className="muted">{c.channels}</td>
                    <td>{c.budget}</td>
                    <td style={{ minWidth: 110 }}><Progress value={c.progress} /></td>
                    <td><Tone v={c.state} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Pendiente de aprobar">
          {content.filter((c) => c.status === 'pendiente aprobación').map((c) => (
            <div key={c.id} className="list-item">
              <div style={{ flex: 1 }}><b>{c.title}</b><div className="faint">{clientById[c.clientId].name} · {fdate(c.date)}</div></div>
              <a className="btn sm" href="#/aprobaciones">Revisar</a>
            </div>
          ))}
        </Card>
      </div>
      <Card title="Leads por mes" sub="Datos de ejemplo" className="mt">
        <MiniBars
          labels={['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']}
          series={[
            { name: 'Orgánico', color: '#d4d4d6', values: [12, 9, 15, 18, 21, 9] },
            { name: 'Pagado', color: '#a7744f', values: [6, 7, 9, 12, 17, 8] },
          ]}
        />
      </Card>
    </div>
  );
}
