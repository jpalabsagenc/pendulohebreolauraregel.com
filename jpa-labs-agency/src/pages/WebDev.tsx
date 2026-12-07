import { useLookups, useStore } from '../store/AppStore';
import { Card, Empty, Kpi, PageHead, Person, Progress } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Website } from '../data/types';

const webFields: Field[] = [
  { key: 'name', label: 'Proyecto web', type: 'text', required: true, wide: true },
  { key: 'clientId', label: 'Cliente', type: 'client', placeholder: 'JPA Labs (marca propia)' },
  { key: 'url', label: 'Dirección (URL)', type: 'text', placeholder: 'www.ejemplo.com' },
  { key: 'kind', label: 'Tipo', type: 'select', options: ['Landing', 'Corporativa', 'E-commerce', 'Blog', 'App web', 'Otro'] },
  { key: 'stage', label: 'Fase', type: 'select', options: ['Propuesta', 'Diseño', 'Desarrollo', 'Revisión', 'Publicada', 'Mantenimiento', 'En pausa'] },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'progress', label: 'Avance (%)', type: 'number', min: 0, max: 100 },
  { key: 'notes', label: 'Notas', type: 'textarea' },
];

export function WebDev() {
  const { data } = useStore();
  const { clientById } = useLookups();
  const ed = useEditor<Website>({
    col: 'websites',
    noun: 'proyecto web',
    fields: webFields,
    blank: () => ({ name: '', clientId: '', url: '', kind: 'Landing', stage: 'Propuesta', ownerId: 'liam', progress: 0, notes: '' }),
    prefix: 'w',
  });
  const list = data.websites;
  const href = (u: string) => (/^https?:\/\//.test(u) ? u : `https://${u}`);

  return (
    <div className="page">
      <PageHead
        title="Desarrollo web"
        desc="Webs, tiendas y landing pages del equipo de Liam y Ethan. Nada se despliega automáticamente: cada publicación pasa por tu aprobación."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nuevo proyecto web</button>}
      />
      <div className="grid g-4">
        <Kpi label="Proyectos web" value={String(list.length)} />
        <Kpi label="En desarrollo" value={String(list.filter((w) => ['Diseño', 'Desarrollo', 'Revisión'].includes(w.stage)).length)} />
        <Kpi label="Publicadas" value={String(list.filter((w) => w.stage === 'Publicada' || w.stage === 'Mantenimiento').length)} />
        <Kpi label="En pausa" value={String(list.filter((w) => w.stage === 'En pausa').length)} />
      </div>
      {list.length === 0 && <Card className="mt"><Empty text="No hay proyectos web. Añade el primero (por ejemplo, la web de la propia agencia)." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Crear proyecto web</button>} /></Card>}
      <div className="grid g-2 mt">
        {list.map((w) => (
          <Card key={w.id} onClick={() => ed.openEdit(w)}>
            <div style={{ margin: '-18px -18px 14px', borderRadius: '14px 14px 0 0', overflow: 'hidden', borderBottom: '1px solid var(--line)' }}>
              <div className="row" style={{ background: '#1a1a1d', padding: '8px 12px', gap: 6 }}>
                {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} className="status-dot" style={{ background: c }} />)}
                <span className="faint" style={{ marginLeft: 8, background: '#0f0f11', padding: '2px 10px', borderRadius: 6, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {w.url ? <a href={href(w.url)} target="_blank" rel="noreferrer noopener" onClick={(e) => e.stopPropagation()}>{w.url}</a> : 'Sin dirección todavía'}
                </span>
              </div>
              <div style={{ height: 100, background: 'linear-gradient(160deg, #26221f, #111113)', padding: 16 }}>
                <div style={{ width: '45%', height: 12, background: '#3a3632', borderRadius: 4 }} />
                <div style={{ width: '70%', height: 22, background: '#4a443e', borderRadius: 4, marginTop: 12 }} />
                <div style={{ width: '30%', height: 22, background: '#a7744f', borderRadius: 6, marginTop: 12 }} />
              </div>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>{w.name}</b><span className="badge">{w.stage}</span></div>
            <div className="faint" style={{ margin: '4px 0 10px' }}>{clientById[w.clientId]?.name ?? 'JPA Labs'} · {w.kind}</div>
            <Progress value={w.progress} />
            <div className="mt"><Person id={w.ownerId} /></div>
          </Card>
        ))}
      </div>
      {ed.modal}
    </div>
  );
}
