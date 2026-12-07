import { useLookups, useStore } from '../store/AppStore';
import { Card, Empty, Kpi, PageHead, Person, Progress, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import { navigate } from '../router';
import type { Production } from '../data/types';

const STAGES: Production['stage'][] = ['Idea', 'Guion', 'Preproducción', 'Rodaje', 'Montaje', 'Animación', 'Revisión', 'Entregado'];

const productionFields: Field[] = [
  { key: 'title', label: 'Pieza', type: 'text', required: true, wide: true },
  { key: 'clientId', label: 'Cliente', type: 'client', placeholder: 'JPA Labs (marca propia)' },
  { key: 'type', label: 'Tipo', type: 'select', options: ['Reel', 'Vídeo corporativo', 'Anuncio', 'YouTube', 'TikTok', 'Motion', 'Fotografía', 'Otro'] },
  { key: 'stage', label: 'Fase', type: 'select', options: STAGES },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'duration', label: 'Duración / formato', type: 'text', placeholder: '0:30 · 9:16' },
  { key: 'due', label: 'Entrega', type: 'date' },
  { key: 'progress', label: 'Avance (%)', type: 'number', min: 0, max: 100 },
  { key: 'brief', label: 'Brief, guion o storyboard', type: 'textarea', hint: 'Pídele a Noah el guion en Conversaciones y pégalo aquí.' },
];

export function Audiovisual() {
  const { data } = useStore();
  const { clientById } = useLookups();
  const ed = useEditor<Production>({
    col: 'productions',
    noun: 'pieza audiovisual',
    fields: productionFields,
    blank: () => ({ title: '', clientId: '', type: 'Reel', stage: 'Idea', ownerId: 'noah', progress: 0, duration: '', due: today(), brief: '' }),
    prefix: 'v',
  });
  const list = data.productions;
  const open = list.filter((p) => p.stage !== 'Entregado');
  const weekEnd = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  return (
    <div className="page">
      <PageHead
        title="Producción audiovisual"
        desc="Vídeo, fotografía y motion graphics del equipo de Noah y Luna. La generación de vídeo con IA llegará en la etapa 4; de momento el equipo prepara guiones y storyboards."
        actions={
          <>
            <button className="btn" onClick={() => navigate('/conversaciones?con=noah')}><Icon name="chat" /> Pedir guion a Noah</button>
            <button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva pieza</button>
          </>
        }
      />
      <div className="grid g-4">
        <Kpi label="Piezas en producción" value={String(open.length)} />
        <Kpi label="Entregas en 7 días" value={String(open.filter((p) => p.due && p.due <= weekEnd).length)} />
        <Kpi label="En revisión" value={String(list.filter((p) => p.stage === 'Revisión').length)} />
        <Kpi label="Entregadas" value={String(list.filter((p) => p.stage === 'Entregado').length)} />
      </div>
      {list.length === 0 && <Card className="mt"><Empty text="No hay piezas en producción. Crea la primera y pide el guion al equipo." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Crear pieza</button>} /></Card>}
      <div className="grid g-auto mt">
        {list.map((p, i) => (
          <Card key={p.id} onClick={() => ed.openEdit(p)}>
            <div
              style={{
                height: 112, margin: '-18px -18px 14px', borderRadius: '14px 14px 0 0', display: 'grid', placeItems: 'center',
                background: `linear-gradient(135deg, hsl(${20 + (i % 8) * 25} 25% 18%), #0f0f11)`, borderBottom: '1px solid var(--line)',
              }}
            >
              <span className="icon-btn" style={{ width: 48, height: 48, borderRadius: '50%' }}><Icon name="play" /></span>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>{p.title}</b><span className="badge">{p.type}</span></div>
            <div className="faint" style={{ margin: '4px 0 10px' }}>
              {clientById[p.clientId]?.name ?? 'JPA Labs'} · Fase: {p.stage}{p.duration ? ` · ${p.duration}` : ''}{p.due ? ` · entrega ${fdate(p.due)}` : ''}
            </div>
            <Progress value={p.progress} color="#a7744f" />
            <div className="mt"><Person id={p.ownerId} /></div>
          </Card>
        ))}
      </div>
      <Card title="Flujo de producción" className="mt">
        <div className="row wrap" style={{ gap: 8 }}>
          {STAGES.map((s, i) => (
            <span key={s} className="row" style={{ gap: 8 }}>
              <span className="chip">{s} · {list.filter((p) => p.stage === s).length}</span>
              {i < STAGES.length - 1 && <span className="faint">→</span>}
            </span>
          ))}
        </div>
      </Card>
      {ed.modal}
    </div>
  );
}
