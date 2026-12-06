import { websites } from '../data/mock';
import { Card, Kpi, PageHead, Person, Progress } from '../components/ui';

export function WebDev() {
  return (
    <div className="page">
      <PageHead title="Desarrollo web" desc="Webs, tiendas y landing pages del equipo de Liam y Ethan. Las URL son ficticias y nada se despliega desde la demo." />
      <div className="grid g-4">
        <Kpi label="Proyectos web" value={String(websites.length)} />
        <Kpi label="Rendimiento medio" value="92 / 100" hint="Auditoría simulada" />
        <Kpi label="Incidencias abiertas" value={String(websites.reduce((s, w) => s + w.issues, 0))} />
        <Kpi label="Disponibilidad" value="99,9 %" hint="Valor de ejemplo" />
      </div>
      <div className="grid g-2 mt">
        {websites.map((w) => (
          <Card key={w.id}>
            <div style={{ margin: '-18px -18px 14px', borderRadius: '14px 14px 0 0', overflow: 'hidden', borderBottom: '1px solid var(--line)' }}>
              <div className="row" style={{ background: '#1a1a1d', padding: '8px 12px', gap: 6 }}>
                {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} className="status-dot" style={{ background: c }} />)}
                <span className="faint" style={{ marginLeft: 8, background: '#0f0f11', padding: '2px 10px', borderRadius: 6, flex: 1 }}>https://{w.url}</span>
              </div>
              <div style={{ height: 120, background: 'linear-gradient(160deg, #26221f, #111113)', padding: 16 }}>
                <div style={{ width: '45%', height: 12, background: '#3a3632', borderRadius: 4 }} />
                <div style={{ width: '70%', height: 22, background: '#4a443e', borderRadius: 4, marginTop: 12 }} />
                <div style={{ width: '30%', height: 26, background: '#a7744f', borderRadius: 6, marginTop: 14 }} />
              </div>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>{w.name}</b><span className="badge">{w.stage}</span></div>
            <div className="faint" style={{ margin: '4px 0 10px' }}>{w.stack} · rendimiento {w.perf || '—'} · {w.issues} incidencias</div>
            <Progress value={w.progress} />
            <div className="mt"><Person id={w.ownerId} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}
