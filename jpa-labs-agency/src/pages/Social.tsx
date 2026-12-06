import { socialAccounts, content, clientById } from '../data/mock';
import { Card, PageHead, Person, Sparkline, Tone, fdate } from '../components/ui';
import { useStore } from '../store/AppStore';
import { Icon } from '../components/Icon';

export function Social() {
  const { dispatch } = useStore();
  return (
    <div className="page">
      <PageHead
        title="Redes sociales"
        desc="Perfiles y publicaciones gestionados por Sofia. No hay ninguna cuenta conectada: las cifras son de ejemplo y nada se publica."
        actions={<button className="btn" onClick={() => dispatch({ type: 'toast', text: 'Conectar redes sociales requiere la fase de integraciones. Nada se ha conectado.' })}><Icon name="link" /> Conectar cuentas</button>}
      />
      <div className="grid g-auto">
        {socialAccounts.map((a, i) => (
          <Card key={a.network}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b>{a.network}</b>
              <span className="badge"><Icon name="lock" size={12} /> No conectada</span>
            </div>
            <div className="faint">{a.handle}</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 10 }}>{a.followers.toLocaleString('es-ES')}</div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="up" style={{ fontSize: 12, fontWeight: 600 }}>▲ {a.growth.toLocaleString('es-ES')} % este mes</span>
              <span className="faint">{a.posts} publicaciones</span>
            </div>
            <Sparkline values={[3, 4, 3.6, 5, 5.4, 6, 6.8, 7.2].map((v) => v * (1 + i * 0.1) + (i % 2) * Math.sin(v))} />
          </Card>
        ))}
      </div>
      <Card title="Publicaciones recientes y programadas" className="mt">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Publicación</th><th>Red</th><th>Cliente</th><th>Formato</th><th>Fecha</th><th>Responsable</th><th>Estado</th></tr></thead>
            <tbody>
              {[...content].sort((a, b) => a.date.localeCompare(b.date)).map((c) => (
                <tr key={c.id}>
                  <td><b>{c.title}</b></td>
                  <td className="muted">{c.network}</td>
                  <td className="muted">{clientById[c.clientId].name}</td>
                  <td className="muted">{c.format}</td>
                  <td className="faint">{fdate(c.date)}</td>
                  <td><Person id={c.ownerId} /></td>
                  <td><Tone v={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
