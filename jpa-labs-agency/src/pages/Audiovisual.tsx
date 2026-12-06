import { productions } from '../data/mock';
import { Card, Kpi, PageHead, Person, Progress, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

const pipeline = ['Preproducción', 'Guion', 'Rodaje', 'Montaje', 'Animación', 'Retoque', 'Corrección de color', 'Entrega'];

export function Audiovisual() {
  return (
    <div className="page">
      <PageHead title="Producción audiovisual" desc="Vídeo, fotografía y motion graphics del equipo de Noah y Luna." />
      <div className="grid g-4">
        <Kpi label="Piezas en producción" value={String(productions.length)} />
        <Kpi label="Entregas esta semana" value="3" />
        <Kpi label="Revisiones medias" value="1,6" hint="Por pieza" />
        <Kpi label="Horas de render" value="36 h" hint="Estimación de ejemplo" />
      </div>
      <div className="grid g-auto mt">
        {productions.map((p, i) => (
          <Card key={p.id}>
            <div
              style={{
                height: 132, margin: '-18px -18px 14px', borderRadius: '14px 14px 0 0', display: 'grid', placeItems: 'center',
                background: `linear-gradient(135deg, hsl(${20 + i * 25} 25% 18%), #0f0f11)`, borderBottom: '1px solid var(--line)',
              }}
            >
              <span className="icon-btn" style={{ width: 48, height: 48, borderRadius: '50%' }}><Icon name="play" /></span>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>{p.title}</b><span className="badge">{p.type}</span></div>
            <div className="faint" style={{ margin: '4px 0 10px' }}>Fase: {p.stage} · {p.duration} · entrega {fdate(p.due)}</div>
            <Progress value={p.progress} color="#a7744f" />
            <div className="mt"><Person id={p.ownerId} /></div>
          </Card>
        ))}
      </div>
      <Card title="Flujo de producción" className="mt">
        <div className="row wrap" style={{ gap: 8 }}>
          {pipeline.map((s, i) => (
            <span key={s} className="row" style={{ gap: 8 }}>
              <span className="chip">{s} · {productions.filter((p) => p.stage === s).length}</span>
              {i < pipeline.length - 1 && <span className="faint">→</span>}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
